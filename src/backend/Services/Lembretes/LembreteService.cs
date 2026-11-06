using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    // Lembretes automáticos (RF-10):
    // - vacina com a próxima dose nos próximos 7 dias -> avisa o tutor
    // - evento de rotina nas próximas 24 horas -> avisa o dono do evento
    // - consulta confirmada: no dia -> avisa o tutor; na hora anterior -> avisa o vet
    // Cada lembrete (por tipo + referência) só é criado uma vez.
    public class LembreteService(ApplicationDbContext context, INotificacaoService notificacaoService)
    {
        private readonly ApplicationDbContext _context = context;
        private readonly INotificacaoService _notificacaoService = notificacaoService;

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
                .Select(v => new { v.Id, v.PetId, v.Tipo, v.DataProximaDose })
                .ToListAsync();

            foreach (var vacina in vacinas)
            {
                if (!DateTime.TryParse(vacina.DataProximaDose, out var proximaDose))
                    continue;

                var dias = (proximaDose.Date - hoje).Days;
                if (dias < 0 || dias > 7)
                    continue;

                var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, vacina.PetId);
                if (string.IsNullOrEmpty(tutorId))
                    continue;

                if (await JaFoiAvisado(tutorId, "lembrete_vacina", vacina.Id))
                    continue;

                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, vacina.PetId);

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
                criados++;
            }

            // ---------- Eventos de rotina ----------
            var limite = agoraUtc.AddHours(24);
            var eventos = await _context.EventosRotina
                .Where(e => e.DataHora >= agoraUtc && e.DataHora <= limite)
                .ToListAsync();

            foreach (var evento in eventos)
            {
                if (evento.Status == "cancelado" || evento.Status == "concluido")
                    continue;

                if (await JaFoiAvisado(evento.UserId, "lembrete_evento", evento.Id))
                    continue;

                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, evento.PetId);
                var dataUtc = DateTime.SpecifyKind(evento.DataHora, DateTimeKind.Utc);
                var horario = TimeZoneInfo.ConvertTimeFromUtc(dataUtc, fusoBrasil);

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

            return criados;
        }

        // Confere se esse lembrete já foi criado antes, para não repetir.
        private async Task<bool> JaFoiAvisado(string userId, string tipo, string referenciaId)
        {
            return await _context.Notificacoes.AnyAsync(n =>
                n.UserId == userId && n.Tipo == tipo && n.ReferenciaId == referenciaId);
        }
    }
}