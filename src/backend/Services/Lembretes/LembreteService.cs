using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;

namespace PetLife.Api.Services
{
    // Lembretes automáticos (RF-10):
    // - vacina com a próxima dose nos próximos 7 dias -> avisa o tutor
    // - evento de rotina nas próximas 24 horas -> avisa o dono do evento
    // Cada vacina ou evento só gera um lembrete.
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