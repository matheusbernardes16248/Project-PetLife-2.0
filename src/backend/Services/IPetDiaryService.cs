using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    public interface IPetDiaryService
    {
        Task<IEnumerable<PetDiaryEntry>> GetAllAsync(string? petId = null);
        Task<PetDiaryEntry?> GetByIdAsync(string id);
        Task<PetDiaryEntry> CreateAsync(CreatePetDiaryDto dto);
        Task<PetDiaryEntry?> UpdateAsync(string id, UpdatePetDiaryDto dto);
        Task<bool> DeleteAsync(string id);
    }
}
