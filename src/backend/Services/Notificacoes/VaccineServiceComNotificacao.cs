using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    /// <summary>
    /// Envolve o VaccineService original (sem alterá-lo) e avisa o tutor
    /// quando o veterinário registra uma vacina do pet.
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

        public Task<Vaccine?> UpdateAsync(string id, UpdateVaccineDto dto) => _original.UpdateAsync(id, dto);

        public Task<Vaccine?> AddReforcoAsync(string id, CreateReforcoDto dto) => _original.AddReforcoAsync(id, dto);

        public Task<Vaccine?> ConfirmarAsync(string id) => _original.ConfirmarAsync(id);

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
    }
}
