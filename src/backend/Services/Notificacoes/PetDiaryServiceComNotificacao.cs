using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    /// <summary>
    /// Envolve o PetDiaryService original (sem alterá-lo) e avisa os veterinários
    /// que acompanham o pet quando o tutor registra no diário uma suspeita
    /// (ex.: "vômito", "febre"). Registros sem suspeita não geram aviso, para não
    /// encher a lista do vet.
    /// </summary>
    public class PetDiaryServiceComNotificacao(
        PetDiaryService original,
        ApplicationDbContext context,
        INotificacaoService notificacaoService) : IPetDiaryService
    {
        private readonly PetDiaryService _original = original;
        private readonly ApplicationDbContext _context = context;
        private readonly INotificacaoService _notificacaoService = notificacaoService;

        public Task<IEnumerable<PetDiaryEntry>> GetAllAsync(string userId, bool isVeterinario, string? petId = null) =>
            _original.GetAllAsync(userId, isVeterinario, petId);

        public Task<PetDiaryEntry?> GetByIdAsync(string id, string userId, bool isVeterinario) =>
            _original.GetByIdAsync(id, userId, isVeterinario);

        public Task<PetDiaryEntry?> UpdateAsync(string id, UpdatePetDiaryDto dto, string userId) =>
            _original.UpdateAsync(id, dto, userId);

        public Task<bool> DeleteAsync(string id, string userId) => _original.DeleteAsync(id, userId);

        public async Task<PetDiaryEntry> CreateAsync(CreatePetDiaryDto dto, string userId)
        {
            var registro = await _original.CreateAsync(dto, userId);

            if (!string.IsNullOrWhiteSpace(registro.Suspeita))
            {
                var vets = await NotificacaoHelper.VetsDoPetAsync(_context, registro.PetId);
                if (vets.Count > 0)
                {
                    var tutor = await NotificacaoHelper.NomeDoUsuarioAsync(_context, userId, "O tutor");
                    var pet = await NotificacaoHelper.NomeDoPetAsync(_context, registro.PetId);

                    foreach (var vetId in vets.Where(v => v != userId))
                    {
                        await NotificacaoHelper.NotificarAsync(
                            _notificacaoService,
                            vetId,
                            "Novo registro no diário",
                            $"{tutor} registrou no diário de {pet}: suspeita de {registro.Suspeita}.",
                            "diario_suspeita",
                            registro.PetId);
                    }
                }
            }

            return registro;
        }
    }
}
