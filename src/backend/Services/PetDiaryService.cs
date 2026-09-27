using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    public class PetDiaryService(ApplicationDbContext context) : IPetDiaryService
    {
        private readonly ApplicationDbContext _context = context;

        public async Task<IEnumerable<PetDiaryEntry>> GetAllAsync(string? petId = null)
        {
            var query = _context.PetDiaries.AsQueryable();

            if (!string.IsNullOrWhiteSpace(petId))
            {
                query = query.Where(d => d.PetId == petId);
            }

            var entries = await query.ToListAsync();

            // Ordena pelo registro de data (mais recente primeiro) e depois por criação
            return entries
                .OrderByDescending(d => d.DataRegistro)
                .ThenByDescending(d => d.CriadoAt);
        }

        public async Task<PetDiaryEntry?> GetByIdAsync(string id)
        {
            return await _context.PetDiaries.FirstOrDefaultAsync(d => d.Id == id);
        }

        public async Task<PetDiaryEntry> CreateAsync(CreatePetDiaryDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.PetId))
            {
                throw new ArgumentException("O pet_id é obrigatório.", nameof(dto.PetId));
            }

            if (string.IsNullOrWhiteSpace(dto.DataRegistro))
            {
                throw new ArgumentException("A data de registro é obrigatória.", nameof(dto.DataRegistro));
            }

            if (string.IsNullOrWhiteSpace(dto.Registro))
            {
                throw new ArgumentException("O registro/descrição é obrigatório.", nameof(dto.Registro));
            }

            var tags = dto.Tags?
                .Where(t => !string.IsNullOrWhiteSpace(t))
                .Select(t => t.Trim())
                .Distinct()
                .ToList() ?? new List<string>();

            var entry = new PetDiaryEntry
            {
                Id = Guid.NewGuid().ToString(),
                PetId = dto.PetId.Trim(),
                UsuarioId = string.IsNullOrWhiteSpace(dto.UsuarioId) ? null : dto.UsuarioId.Trim(),
                PerfilAutor = string.IsNullOrWhiteSpace(dto.PerfilAutor) ? "tutor" : dto.PerfilAutor.Trim().ToLowerInvariant(),
                DataRegistro = dto.DataRegistro.Trim(),
                Tags = tags,
                Registro = dto.Registro.Trim(),
                Suspeita = string.IsNullOrWhiteSpace(dto.Suspeita) ? null : dto.Suspeita.Trim(),
                CriadoAt = dto.CriadoAt ?? DateTime.UtcNow
            };

            _context.PetDiaries.Add(entry);
            await _context.SaveChangesAsync();

            return entry;
        }

        public async Task<PetDiaryEntry?> UpdateAsync(string id, UpdatePetDiaryDto dto)
        {
            var entry = await _context.PetDiaries.FirstOrDefaultAsync(d => d.Id == id);
            if (entry == null)
            {
                return null;
            }

            if (dto.DataRegistro != null)
            {
                if (string.IsNullOrWhiteSpace(dto.DataRegistro))
                {
                    throw new ArgumentException("A data de registro não pode ser vazia.", nameof(dto.DataRegistro));
                }
                entry.DataRegistro = dto.DataRegistro.Trim();
            }

            if (dto.Registro != null)
            {
                if (string.IsNullOrWhiteSpace(dto.Registro))
                {
                    throw new ArgumentException("O registro não pode ser vazio.", nameof(dto.Registro));
                }
                entry.Registro = dto.Registro.Trim();
            }

            if (dto.Tags != null)
            {
                entry.Tags = dto.Tags
                    .Where(t => !string.IsNullOrWhiteSpace(t))
                    .Select(t => t.Trim())
                    .Distinct()
                    .ToList();
            }

            if (dto.Suspeita != null)
            {
                entry.Suspeita = string.IsNullOrWhiteSpace(dto.Suspeita) ? null : dto.Suspeita.Trim();
            }

            if (dto.PerfilAutor != null)
            {
                entry.PerfilAutor = string.IsNullOrWhiteSpace(dto.PerfilAutor) ? "tutor" : dto.PerfilAutor.Trim().ToLowerInvariant();
            }

            if (dto.UsuarioId != null)
            {
                entry.UsuarioId = string.IsNullOrWhiteSpace(dto.UsuarioId) ? null : dto.UsuarioId.Trim();
            }

            await _context.SaveChangesAsync();

            return entry;
        }

        public async Task<bool> DeleteAsync(string id)
        {
            var entry = await _context.PetDiaries.FirstOrDefaultAsync(d => d.Id == id);
            if (entry == null)
            {
                return false;
            }

            _context.PetDiaries.Remove(entry);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}
