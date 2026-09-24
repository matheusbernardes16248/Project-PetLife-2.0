using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    // RF-05: Histórico Clínico (Eventos Médicos)
    public interface IMedicalEventService
    {
        Task<IEnumerable<MedicalEvent>> GetAllAsync(string? petId = null);
        Task<MedicalEvent?> GetByIdAsync(string id);
        Task<MedicalEvent> CreateAsync(CreateMedicalEventDto dto);
        Task<MedicalEvent?> UpdateAsync(string id, UpdateMedicalEventDto dto);
        // solicitanteId: quando informado, valida a regra de autoria (só o autor pode excluir).
        Task<bool> DeleteAsync(string id, string? solicitanteId = null);
    }
}
