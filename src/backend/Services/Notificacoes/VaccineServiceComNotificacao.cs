using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    /// <summary>
    /// Envolve o VaccineService original (sem alterá-lo) e avisa:
    /// - o tutor, quando o veterinário registra ou agenda uma vacina do pet;
    /// - o veterinário escolhido, quando o tutor agenda uma vacina com ele;
    /// - o tutor, quando o veterinário confirma a vacina agendada.
    /// </summary>
    public class VaccineServiceComNotificacao(
        VaccineService original,
        ApplicationDbContext context,
        INotificacaoService notificacaoService) : IVaccineService
    {
        private readonly VaccineService _original = original;
        private readonly ApplicationDbContext _context = context;
        private readonly INotificacaoService _notificacaoService = notificacaoService;

        public Task<IEnumerable<Vaccine>> GetAllAsync(string? petId = null) => _original.GetAllAsync(petId);

        public Task<Vaccine?> GetByIdAsync(string id) => _original.GetByIdAsync(id);

        // A Agenda do tutor cria a vacina agendada e logo depois salva o veterinário
        // escolhido. Quando o vet é definido nesse pedido, ele é avisado.
        public async Task<Vaccine?> UpdateAsync(string id, UpdateVaccineDto dto)
        {
            var vetAntes = await _context.Vaccines
                .Where(v => v.Id == id)
                .Select(v => v.VeterinarioId)
                .FirstOrDefaultAsync();

            var vacina = await _original.UpdateAsync(id, dto);

            if (vacina != null
                && vacina.Status == StatusVacina.AGENDADA
                && vacina.OrigemRegistro == OrigemRegistro.TUTOR
                && !string.IsNullOrWhiteSpace(vacina.VeterinarioId)
                && vacina.VeterinarioId != vetAntes)
            {
                var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, vacina.PetId);
                var tutor = await NotificacaoHelper.NomeDoUsuarioAsync(_context, tutorId, "O tutor");
                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, vacina.PetId);

                await NotificacaoHelper.NotificarAsync(
                    _notificacaoService,
                    vacina.VeterinarioId,
                    "Pedido de vacina",
                    $"{tutor} pediu a vacina {vacina.Tipo} de {pet}{QuandoAgendada(vacina)}. Confirme na sua agenda.",
                    "vacina_solicitada",
                    vacina.Id);
            }

            return vacina;
        }

        public Task<Vaccine?> AddReforcoAsync(string id, CreateReforcoDto dto) => _original.AddReforcoAsync(id, dto);

        public async Task<Vaccine?> ConfirmarAsync(string id)
        {
            var vacina = await _original.ConfirmarAsync(id);
            if (vacina == null) return null;

            var veterinario = await NotificacaoHelper.NomeDoUsuarioAsync(_context, vacina.VeterinarioId, "O veterinário");
            var pet = await NotificacaoHelper.NomeDoPetAsync(_context, vacina.PetId);

            await NotificacaoHelper.NotificarAsync(
                _notificacaoService,
                await NotificacaoHelper.TutorDoPetAsync(_context, vacina.PetId),
                "Vacina confirmada",
                $"{veterinario} confirmou a vacina {vacina.Tipo} de {pet}{QuandoAgendada(vacina)}.",
                "vacina_confirmada",
                vacina.Id);

            return vacina;
        }

        public Task<Vaccine?> AplicarAsync(string id, AplicarVacinaDto dto) => _original.AplicarAsync(id, dto);

        public Task<bool> DeleteAsync(string id) => _original.DeleteAsync(id);

        public async Task<Vaccine> CreateAsync(CreateVaccineDto dto)
        {
            var vacina = await _original.CreateAsync(dto);

            // Vacinas do tutor são só histórico, então só as do veterinário geram aviso.
            if (vacina.OrigemRegistro == OrigemRegistro.VETERINARIO)
            {
                var veterinario = await NotificacaoHelper.NomeDoUsuarioAsync(_context, vacina.VeterinarioId, "O veterinário");
                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, vacina.PetId);

                // Vacina marcada para o futuro (ainda não aplicada): o tutor é avisado do agendamento.
                if (vacina.Status != StatusVacina.APLICADA)
                {
                    await NotificacaoHelper.NotificarAsync(
                        _notificacaoService,
                        await NotificacaoHelper.TutorDoPetAsync(_context, vacina.PetId),
                        "Vacina agendada",
                        $"{veterinario} agendou a vacina {vacina.Tipo} de {pet}{QuandoAgendada(vacina)}.",
                        "vacina_agendada",
                        vacina.Id);
                    return vacina;
                }

                var mensagem = $"{veterinario} registrou a vacina {vacina.Tipo} de {pet}.";
                if (!string.IsNullOrWhiteSpace(vacina.DataProximaDose))
                {
                    mensagem += $" Próxima dose em {NotificacaoHelper.FormatarData(vacina.DataProximaDose)}.";
                }

                await NotificacaoHelper.NotificarAsync(
                    _notificacaoService,
                    await NotificacaoHelper.TutorDoPetAsync(_context, vacina.PetId),
                    "Vacina registrada",
                    mensagem,
                    "vacina_registrada",
                    vacina.Id);
            }

            return vacina;
        }

        // " para 18/11/2026 às 10:30", usando a data agendada (ou a de aplicação).
        private static string QuandoAgendada(Vaccine vacina)
        {
            var data = NotificacaoHelper.FormatarData(vacina.DataAgendada ?? vacina.DataAplicacao);
            if (string.IsNullOrWhiteSpace(data)) return string.Empty;
            return string.IsNullOrWhiteSpace(vacina.Hora)
                ? $" para {data}"
                : $" para {data} às {vacina.Hora}";
        }
    }
}
