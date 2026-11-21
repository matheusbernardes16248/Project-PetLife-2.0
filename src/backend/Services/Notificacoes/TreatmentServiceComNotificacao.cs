using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    /// <summary>
    /// Envolve o TreatmentService original (sem alterá-lo) e avisa o tutor
    /// quando o veterinário prescreve um tratamento para o pet.
    /// Os lembretes de cada dose ficam no LembreteService.
    /// </summary>
    public class TreatmentServiceComNotificacao(
        TreatmentService original,
        ApplicationDbContext context,
        INotificacaoService notificacaoService) : ITreatmentService
    {
        private readonly TreatmentService _original = original;
        private readonly ApplicationDbContext _context = context;
        private readonly INotificacaoService _notificacaoService = notificacaoService;

        public Task<IEnumerable<Treatment>> GetByPetAsync(string petId) => _original.GetByPetAsync(petId);

        public Task<Treatment?> GetByIdAsync(string id) => _original.GetByIdAsync(id);

        public Task<Treatment?> UpdateAsync(string id, Treatment treatment) => _original.UpdateAsync(id, treatment);

        public Task<bool> DeleteAsync(string id) => _original.DeleteAsync(id);

        public async Task<Treatment> CreateAsync(Treatment treatment)
        {
            var criado = await _original.CreateAsync(treatment);

            // Só avisa quando quem prescreveu foi o veterinário (e não o próprio tutor).
            var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, criado.PetId);
            if (!string.IsNullOrWhiteSpace(criado.VeterinarioId)
                && !string.IsNullOrWhiteSpace(tutorId)
                && !string.Equals(tutorId, criado.VeterinarioId, StringComparison.Ordinal))
            {
                var vet = await NotificacaoHelper.NomeDoUsuarioAsync(_context, criado.VeterinarioId, "O veterinário");
                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, criado.PetId);
                var dose = string.IsNullOrWhiteSpace(criado.Dose) ? "" : $" ({criado.Dose})";
                var frequencia = criado.FrequenciaHoras is > 0 ? $", a cada {criado.FrequenciaHoras}h" : "";

                await NotificacaoHelper.NotificarAsync(
                    _notificacaoService,
                    tutorId,
                    "Novo tratamento",
                    $"{vet} prescreveu {criado.Medicamento}{dose}{frequencia} para {pet}.",
                    "tratamento_prescrito",
                    criado.PetId);
            }

            return criado;
        }
    }
}
