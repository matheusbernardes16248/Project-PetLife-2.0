using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    public class TreatmentService(ApplicationDbContext context) : ITreatmentService
    {
        private readonly ApplicationDbContext _context = context;

        public async Task<IEnumerable<Treatment>> GetByPetAsync(string petId)
        {
            return await _context.Treatments
                .Where(t => t.PetId == petId)
                .ToListAsync();
        }

        public async Task<Treatment> CreateAsync(Treatment treatment)
        {
            if (string.IsNullOrWhiteSpace(treatment.Id))
            {
                treatment.Id = Guid.NewGuid().ToString();
            }

            if (string.IsNullOrWhiteSpace(treatment.PrescritoPor))
            {
                treatment.PrescritoPor = string.IsNullOrWhiteSpace(treatment.VeterinarioId)
                    ? "Tutor"
                    : "Veterinário";
            }

            _context.Treatments.Add(treatment);
            await _context.SaveChangesAsync();
            return treatment;
        }

        public async Task<Treatment?> UpdateAsync(string id, Treatment updated)
        {
            var existing = await _context.Treatments.FirstOrDefaultAsync(t => t.Id == id);
            if (existing == null) return null;

            existing.VeterinarioId = updated.VeterinarioId ?? existing.VeterinarioId;
            existing.Medicamento = updated.Medicamento;
            existing.Dose = updated.Dose;
            existing.FrequenciaHoras = updated.FrequenciaHoras;
            existing.DuracaoUso = updated.DuracaoUso ?? existing.DuracaoUso;
            existing.Recorrencia = updated.Recorrencia ?? existing.Recorrencia;
            existing.Ciclos = updated.Ciclos ?? existing.Ciclos;
            existing.DataInicio = string.IsNullOrWhiteSpace(updated.DataInicio)
                ? existing.DataInicio
                : updated.DataInicio;
            existing.DataFim = updated.DataFim;
            existing.Ativo = updated.Ativo;
            existing.Observacoes = updated.Observacoes;

            if (!string.IsNullOrWhiteSpace(updated.PrescritoPor))
            {
                existing.PrescritoPor = updated.PrescritoPor;
            }

            if (updated.HistoricoDoses != null)
            {
                existing.HistoricoDoses = updated.HistoricoDoses;
            }

            await _context.SaveChangesAsync();
            return existing;
        }

        public async Task<bool> DeleteAsync(string id)
        {
            var treatment = await _context.Treatments.FirstOrDefaultAsync(t => t.Id == id);
            if (treatment == null) return false;

            _context.Treatments.Remove(treatment);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<Treatment?> GetByIdAsync(string id)
        {
            return await _context.Treatments.FirstOrDefaultAsync(t => t.Id == id);
        }
    }
}