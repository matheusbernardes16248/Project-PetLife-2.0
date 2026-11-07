using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    public interface IVaccineService
    {
        Task<IEnumerable<Vaccine>> GetAllAsync(string? petId = null);
        Task<Vaccine?> GetByIdAsync(string id);
        Task<Vaccine> CreateAsync(CreateVaccineDto dto);
        Task<Vaccine?> UpdateAsync(string id, UpdateVaccineDto dto);
        Task<Vaccine?> AddReforcoAsync(string id, CreateReforcoDto dto);
        Task<Vaccine?> ConfirmarAsync(string id);
        Task<Vaccine?> AplicarAsync(string id, AplicarVacinaDto dto);
        Task<bool> DeleteAsync(string id);
    }
}
