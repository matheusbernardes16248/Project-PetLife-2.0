using System.Globalization;
using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    // Lembretes automáticos (RF-10):
    // - vacina com a próxima dose nos próximos 7 dias -> avisa o tutor
    // - vacina vencida há até 30 dias (sem dose mais nova) -> avisa o tutor
    // - evento de rotina nas próximas 24 horas (cada repetição) -> avisa o dono do evento
    // - consulta confirmada: no dia -> avisa o tutor; na hora anterior -> avisa o vet
    // - pedido de consulta sem resposta há mais de 24 horas -> avisa o vet
    // - tratamento: hora de cada dose e um dia antes de terminar -> avisa o tutor
    // Cada lembrete (por tipo + referência) só é criado uma vez
    // (nos que se repetem, uma vez por repetição/dose).
    public class LembreteService(ApplicationDbContext context, INotificacaoService notificacaoService)
    {
        private readonly ApplicationDbContext _context = context;
        private readonly INotificacaoService _notificacaoService = notificacaoService;

        private const int DiasParaAvisarVacinaVencida = 30;
        private const int HorasParaLembrarPedido = 24;
        private const int MinutosAntesDaDose = 15;

        // Devolve quantos lembretes foram criados.
        public async Task<int> GerarLembretesAsync(DateTime agoraUtc)
        {
            var fusoBrasil = TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo");
            var hoje = TimeZoneInfo.ConvertTimeFromUtc(agoraUtc, fusoBrasil).Date;
            var criados = 0;

            // ---------- Vacinas ----------
            // Lê só os campos que o lembrete usa. Assim, um documento antigo com
            // outro campo em formato errado (ex.: OrigemRegistro salvo como número)
            // não derruba a geração dos lembretes.
            var vacinas = await _context.Vaccines
                .Where(v => v.AlertaReforco && v.DataProximaDose != null)
                .Select(v => new { v.Id, v.PetId, v.Tipo, v.DataAplicacao, v.DataProximaDose })
                .ToListAsync();

            foreach (var vacina in vacinas)
            {
                if (!DateTime.TryParse(vacina.DataProximaDose, out var proximaDose))
                    continue;

                var dias = (proximaDose.Date - hoje).Days;
                var vaiVencer = dias >= 0 && dias <= 7;
                // Vencida há até 30 dias (mais antiga que isso não avisa, para não
                // encher a lista com vacinas esquecidas há muito tempo).
                var venceu = dias < 0 && dias >= -DiasParaAvisarVacinaVencida;
                if (!vaiVencer && !venceu)
                    continue;

                var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, vacina.PetId);
                if (string.IsNullOrEmpty(tutorId))
                    continue;

                var tipoLembrete = vaiVencer ? "lembrete_vacina" : "lembrete_vacina_vencida";
                if (await JaFoiAvisado(tutorId, tipoLembrete, vacina.Id))
                    continue;

                // Vencida, mas o pet já tomou uma dose mais nova da mesma vacina: não avisa.
                if (venceu && await TemDoseMaisNovaAsync(vacina.Id, vacina.PetId, vacina.Tipo, vacina.DataAplicacao))
                    continue;

                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, vacina.PetId);

                if (vaiVencer)
                {
                    var quando = "em " + dias + " dias";
                    if (dias == 0) quando = "hoje";
                    if (dias == 1) quando = "amanhã";

                    await NotificacaoHelper.NotificarAsync(
                        _notificacaoService,
                        tutorId,
                        "Vacina perto do vencimento",
                        "A vacina " + vacina.Tipo + " de " + pet + " vence " + quando + " (" + proximaDose.ToString("dd/MM") + ").",
                        "lembrete_vacina",
                        vacina.Id);
                }
                else
                {
                    await NotificacaoHelper.NotificarAsync(
                        _notificacaoService,
                        tutorId,
                        "Vacina vencida",
                        "A vacina " + vacina.Tipo + " de " + pet + " venceu em " + proximaDose.ToString("dd/MM") + ". Agende o reforço.",
                        "lembrete_vacina_vencida",
                        vacina.Id);
                }
                criados++;
            }

            // ---------- Eventos de rotina ----------
            // Evento único: avisa nas 24 horas antes. Evento que repete (ex.: vermífugo
            // a cada 30 dias): avisa nas 24 horas antes de CADA repetição.
            var limite = agoraUtc.AddHours(24);
            var eventos = await _context.EventosRotina
                .Where(e => e.DataHora <= limite && (e.Recorrente || e.DataHora >= agoraUtc))
                .ToListAsync();

            foreach (var evento in eventos)
            {
                if (evento.Status == "cancelado" || evento.Status == "concluido")
                    continue;

                var ocorrencia = ProximaOcorrencia(evento, agoraUtc);
                if (ocorrencia == null || ocorrencia.Value > limite)
                    continue;

                // Na repetição, só conta o aviso criado para ESTA vez (nas 24 h antes dela).
                var jaAvisado = evento.Recorrente
                    ? await JaFoiAvisadoDesde(evento.UserId, "lembrete_evento", evento.Id, ocorrencia.Value.AddHours(-24))
                    : await JaFoiAvisado(evento.UserId, "lembrete_evento", evento.Id);
                if (jaAvisado)
                    continue;

                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, evento.PetId);
                var horario = TimeZoneInfo.ConvertTimeFromUtc(ocorrencia.Value, fusoBrasil);
                var dia = horario.ToString("dd/MM");
                if (horario.Date == hoje) dia = "hoje";
                if (horario.Date == hoje.AddDays(1)) dia = "amanhã";

                await NotificacaoHelper.NotificarAsync(
                    _notificacaoService,
                    evento.UserId,
                    "Lembrete de rotina",
                    "Lembrete: " + evento.Tipo + " de " + pet + " " + dia + " às " + horario.ToString("HH:mm") + ".",
                    "lembrete_evento",
                    evento.Id);
                criados++;
            }

            // ---------- Consultas confirmadas ----------
            // A consulta guarda Data ("2026-11-20") e Hora ("14:30") em horário
            // local (America/Sao_Paulo). Avisamos o tutor no dia da consulta e o
            // veterinário na hora que antecede o atendimento. Como o job roda de
            // hora em hora, o "1h antes" cai na janela de execução (aproximado).
            var agoraLocal = TimeZoneInfo.ConvertTimeFromUtc(agoraUtc, fusoBrasil);
            var consultas = await _context.Consultas
                .Where(c => c.Status == StatusConsulta.CONFIRMADA)
                .Select(c => new { c.Id, c.PetId, c.VeterinarioId, c.Data, c.Hora, c.TipoAtendimento })
                .ToListAsync();

            foreach (var consulta in consultas)
            {
                var dataParte = (consulta.Data ?? string.Empty).Split('T')[0];
                if (!DateTime.TryParse(dataParte, out var dataConsulta))
                    continue;

                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, consulta.PetId);

                // Tutor: lembrete no dia da consulta.
                if (dataConsulta.Date == hoje)
                {
                    var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, consulta.PetId);
                    if (!string.IsNullOrEmpty(tutorId)
                        && !await JaFoiAvisado(tutorId, "lembrete_consulta_dia", consulta.Id))
                    {
                        var horaTexto = string.IsNullOrWhiteSpace(consulta.Hora) ? "" : " às " + consulta.Hora;
                        await NotificacaoHelper.NotificarAsync(
                            _notificacaoService,
                            tutorId,
                            "Consulta hoje",
                            "A consulta de " + pet + " é hoje" + horaTexto + ".",
                            "lembrete_consulta_dia",
                            consulta.Id);
                        criados++;
                    }
                }

                // Veterinário: lembrete na hora que antecede a consulta.
                if (!string.IsNullOrWhiteSpace(consulta.VeterinarioId)
                    && !string.IsNullOrWhiteSpace(consulta.Hora)
                    && TimeSpan.TryParse(consulta.Hora, out var horaConsulta))
                {
                    var inicioConsulta = dataConsulta.Date + horaConsulta;
                    var minutosAte = (inicioConsulta - agoraLocal).TotalMinutes;

                    // Janela: falta no máximo 60 min e a consulta ainda não começou.
                    if (minutosAte > 0 && minutosAte <= 60
                        && !await JaFoiAvisado(consulta.VeterinarioId, "lembrete_consulta_hora", consulta.Id))
                    {
                        await NotificacaoHelper.NotificarAsync(
                            _notificacaoService,
                            consulta.VeterinarioId,
                            "Consulta em breve",
                            "Você tem uma consulta de " + pet + " às " + consulta.Hora + ".",
                            "lembrete_consulta_hora",
                            consulta.Id);
                        criados++;
                    }
                }
            }

            // ---------- Pedidos de consulta sem resposta ----------
            // O tutor pediu a consulta há mais de 24 horas e o vet ainda não respondeu.
            var pedidoAntigo = agoraUtc.AddHours(-HorasParaLembrarPedido);
            var pedidos = await _context.Consultas
                .Where(c => c.Status == StatusConsulta.SOLICITADA && c.CriadoEm <= pedidoAntigo)
                .Select(c => new { c.Id, c.PetId, c.VeterinarioId, c.Data, c.Hora })
                .ToListAsync();

            foreach (var pedido in pedidos)
            {
                if (string.IsNullOrWhiteSpace(pedido.VeterinarioId))
                    continue;

                // Pedido para uma data que já passou não precisa mais de resposta.
                var dataParte = (pedido.Data ?? string.Empty).Split('T')[0];
                if (DateTime.TryParse(dataParte, out var dataPedido) && dataPedido.Date < hoje)
                    continue;

                if (await JaFoiAvisado(pedido.VeterinarioId, "lembrete_pedido_consulta", pedido.Id))
                    continue;

                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, pedido.PetId);
                var quando = NotificacaoHelper.FormatarData(dataParte);
                var horaTexto = string.IsNullOrWhiteSpace(pedido.Hora) ? "" : " às " + pedido.Hora;

                await NotificacaoHelper.NotificarAsync(
                    _notificacaoService,
                    pedido.VeterinarioId,
                    "Pedido aguardando resposta",
                    "O pedido de consulta de " + pet + " para " + quando + horaTexto + " ainda está sem resposta.",
                    "lembrete_pedido_consulta",
                    pedido.Id);
                criados++;
            }

            // ---------- Tratamentos: hora da dose e fim do tratamento ----------
            // Usa o início, a frequência (de quantas em quantas horas) e o fim do tratamento.
            // Avisa o tutor até 15 minutos antes de cada dose e um dia antes de terminar.
            var tratamentos = await _context.Treatments
                .Where(t => t.Ativo)
                .Select(t => new { t.Id, t.PetId, t.Medicamento, t.Dose, t.FrequenciaHoras, t.DataInicio, t.DataFim })
                .ToListAsync();

            foreach (var tratamento in tratamentos)
            {
                var inicio = LerDataLocal(tratamento.DataInicio, fusoBrasil);
                if (inicio == null)
                    continue;

                var fim = LerDataLocal(tratamento.DataFim, fusoBrasil);
                var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, tratamento.PetId);
                if (string.IsNullOrEmpty(tutorId))
                    continue;

                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, tratamento.PetId);
                var dose = string.IsNullOrWhiteSpace(tratamento.Dose) ? "" : " (" + tratamento.Dose + ")";

                // Hora da dose.
                var frequencia = tratamento.FrequenciaHoras ?? 0;
                if (frequencia >= 1)
                {
                    var proxima = ProximaDose(inicio.Value, frequencia, agoraLocal);
                    var dentroDoTratamento = fim == null || proxima.Date <= fim.Value.Date;
                    var minutosAte = (proxima - agoraLocal).TotalMinutes;

                    if (dentroDoTratamento && minutosAte <= MinutosAntesDaDose)
                    {
                        // Já avisou desta dose? (aviso criado nos 30 min antes dela)
                        var proximaUtc = TimeZoneInfo.ConvertTimeToUtc(
                            DateTime.SpecifyKind(proxima, DateTimeKind.Unspecified), fusoBrasil);
                        if (!await JaFoiAvisadoDesde(tutorId, "lembrete_dose", tratamento.Id, proximaUtc.AddMinutes(-30)))
                        {
                            await NotificacaoHelper.NotificarAsync(
                                _notificacaoService,
                                tutorId,
                                "Hora do remédio",
                                "Dose de " + tratamento.Medicamento + dose + " de " + pet + " às " + proxima.ToString("HH:mm") + ".",
                                "lembrete_dose",
                                tratamento.Id);
                            criados++;
                        }
                    }
                }

                // Tratamento termina amanhã.
                if (fim != null
                    && fim.Value.Date == hoje.AddDays(1)
                    && !await JaFoiAvisado(tutorId, "lembrete_tratamento_fim", tratamento.Id))
                {
                    await NotificacaoHelper.NotificarAsync(
                        _notificacaoService,
                        tutorId,
                        "Tratamento terminando",
                        "O tratamento com " + tratamento.Medicamento + " de " + pet + " termina amanhã (" + fim.Value.ToString("dd/MM") + ").",
                        "lembrete_tratamento_fim",
                        tratamento.Id);
                    criados++;
                }
            }

            return criados;
        }

        // Confere se esse lembrete já foi criado antes, para não repetir.
        private async Task<bool> JaFoiAvisado(string userId, string tipo, string referenciaId)
        {
            return await _context.Notificacoes.AnyAsync(n =>
                n.UserId == userId && n.Tipo == tipo && n.ReferenciaId == referenciaId);
        }

        // Confere se esse aviso já foi criado a partir de uma data (para lembretes que se repetem).
        private async Task<bool> JaFoiAvisadoDesde(string userId, string tipo, string referenciaId, DateTime desdeUtc)
        {
            return await _context.Notificacoes.AnyAsync(n =>
                n.UserId == userId && n.Tipo == tipo && n.ReferenciaId == referenciaId && n.DataHora >= desdeUtc);
        }

        // O pet já tomou uma dose da mesma vacina aplicada depois desta?
        private async Task<bool> TemDoseMaisNovaAsync(string vacinaId, string petId, string tipo, string dataAplicacao)
        {
            if (!DateTime.TryParse(dataAplicacao, out var aplicadaEm))
                return false;

            var outras = await _context.Vaccines
                .Where(v => v.PetId == petId && v.Tipo == tipo && v.Id != vacinaId)
                .Select(v => v.DataAplicacao)
                .ToListAsync();

            return outras.Any(d => DateTime.TryParse(d, out var outraEm) && outraEm.Date > aplicadaEm.Date);
        }

        // Próxima vez que o evento acontece (agora ou depois). Null se já passou e não repete.
        internal static DateTime? ProximaOcorrencia(EventoRotina evento, DateTime agoraUtc)
        {
            var dataUtc = DateTime.SpecifyKind(evento.DataHora, DateTimeKind.Utc);
            if (dataUtc >= agoraUtc)
                return dataUtc;

            if (!evento.Recorrente || evento.IntervaloDias is not > 0)
                return null;

            var intervalo = evento.IntervaloDias.Value;
            var vezes = (int)Math.Ceiling((agoraUtc - dataUtc).TotalDays / intervalo);
            return dataUtc.AddDays((double)vezes * intervalo);
        }

        // Próxima dose (agora ou depois), contando a partir do início, de "frequência" em "frequência" horas.
        internal static DateTime ProximaDose(DateTime inicioLocal, int frequenciaHoras, DateTime agoraLocal)
        {
            if (inicioLocal >= agoraLocal)
                return inicioLocal;

            var vezes = (int)Math.Ceiling((agoraLocal - inicioLocal).TotalHours / frequenciaHoras);
            return inicioLocal.AddHours((double)vezes * frequenciaHoras);
        }

        // Lê uma data salva como texto ("2026-11-20", "2026-11-20T08:00" ou com fuso/Z)
        // e devolve no horário de Brasília.
        internal static DateTime? LerDataLocal(string? texto, TimeZoneInfo fuso)
        {
            if (string.IsNullOrWhiteSpace(texto))
                return null;

            if (!DateTime.TryParse(texto, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var data))
                return null;

            return data.Kind switch
            {
                DateTimeKind.Utc => TimeZoneInfo.ConvertTimeFromUtc(data, fuso),
                DateTimeKind.Local => TimeZoneInfo.ConvertTime(data, fuso),
                _ => data, // sem fuso: já é o horário de Brasília
            };
        }
    }
}