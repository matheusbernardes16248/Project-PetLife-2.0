using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    // RF-05: Histórico Clínico (Eventos Médicos)
    public class MedicalEventService(ApplicationDbContext context) : IMedicalEventService
    {
        private readonly ApplicationDbContext _context = context;

        public async Task<IEnumerable<MedicalEvent>> GetAllAsync(string? petId = null)
        {
            var query = _context.MedicalEvents.AsQueryable();

            if (!string.IsNullOrWhiteSpace(petId))
            {
                query = query.Where(e => e.PetId == petId);
            }

            return await query.ToListAsync();
        }

        public async Task<MedicalEvent?> GetByIdAsync(string id)
        {
            return await _context.MedicalEvents.FirstOrDefaultAsync(e => e.Id == id);
        }

        public async Task<MedicalEvent> CreateAsync(CreateMedicalEventDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.PetId))
            {
                throw new ArgumentException("O pet_id é obrigatório.", nameof(dto.PetId));
            }

            if (string.IsNullOrWhiteSpace(dto.UsuarioId))
            {
                throw new ArgumentException("O usuario_id é obrigatório.", nameof(dto.UsuarioId));
            }

            if (string.IsNullOrWhiteSpace(dto.TipoEvento))
            {
                throw new ArgumentException("O tipo do evento é obrigatório.", nameof(dto.TipoEvento));
            }

            if (string.IsNullOrWhiteSpace(dto.DataEvento))
            {
                throw new ArgumentException("A data do evento é obrigatória.", nameof(dto.DataEvento));
            }

            var medicalEvent = new MedicalEvent
            {
                Id = Guid.NewGuid().ToString(),
                PetId = dto.PetId,
                UsuarioId = dto.UsuarioId,
                PerfilAutor = string.IsNullOrWhiteSpace(dto.PerfilAutor) ? null : dto.PerfilAutor.Trim(),
                VeterinarioId = string.IsNullOrWhiteSpace(dto.VeterinarioId) ? null : dto.VeterinarioId,
                TipoEvento = dto.TipoEvento.Trim(),
                DataEvento = dto.DataEvento,
                Descricao = string.IsNullOrWhiteSpace(dto.Descricao) ? null : dto.Descricao.Trim(),
                CriadoAt = DateTime.UtcNow
            };

            _context.MedicalEvents.Add(medicalEvent);
            await _context.SaveChangesAsync();

            return medicalEvent;
        }

        public async Task<MedicalEvent?> UpdateAsync(string id, UpdateMedicalEventDto dto)
        {
            var medicalEvent = await _context.MedicalEvents.FirstOrDefaultAsync(e => e.Id == id);
            if (medicalEvent == null)
            {
                return null;
            }

            // Regra de autoria: cada usuário só pode editar registros de sua autoria.
            if (!string.IsNullOrWhiteSpace(dto.SolicitanteId)
                && !string.Equals(dto.SolicitanteId, medicalEvent.UsuarioId, StringComparison.Ordinal))
            {
                throw new UnauthorizedAccessException(
                    "Você só pode editar eventos clínicos de sua própria autoria.");
            }

            if (dto.TipoEvento != null)
            {
                if (string.IsNullOrWhiteSpace(dto.TipoEvento))
                {
                    throw new ArgumentException("O tipo do evento não pode ser vazio.", nameof(dto.TipoEvento));
                }
                medicalEvent.TipoEvento = dto.TipoEvento.Trim();
            }

            if (dto.DataEvento != null)
            {
                if (string.IsNullOrWhiteSpace(dto.DataEvento))
                {
                    throw new ArgumentException("A data do evento não pode ser vazia.", nameof(dto.DataEvento));
                }
                medicalEvent.DataEvento = dto.DataEvento;
            }

            if (dto.VeterinarioId != null)
            {
                medicalEvent.VeterinarioId = string.IsNullOrWhiteSpace(dto.VeterinarioId) ? null : dto.VeterinarioId;
            }

            if (dto.Descricao != null)
            {
                medicalEvent.Descricao = string.IsNullOrWhiteSpace(dto.Descricao) ? null : dto.Descricao.Trim();
            }

            await _context.SaveChangesAsync();

            return medicalEvent;
        }

        public async Task<bool> DeleteAsync(string id, string? solicitanteId = null)
        {
            var medicalEvent = await _context.MedicalEvents.FirstOrDefaultAsync(e => e.Id == id);
            if (medicalEvent == null)
            {
                return false;
            }

            // Regra de autoria: cada usuário só pode excluir registros de sua autoria.
            if (!string.IsNullOrWhiteSpace(solicitanteId)
                && !string.Equals(solicitanteId, medicalEvent.UsuarioId, StringComparison.Ordinal))
            {
                throw new UnauthorizedAccessException(
                    "Você só pode excluir eventos clínicos de sua própria autoria.");
            }

            _context.MedicalEvents.Remove(medicalEvent);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}
