using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    /// <summary>
    /// Envolve o ShareService original (sem alterá-lo) e avisa o veterinário
    /// quando um pet é compartilhado com ele ou quando o acesso é removido.
    /// </summary>
    public class ShareServiceComNotificacao(
        ShareService original,
        ApplicationDbContext context,
        INotificacaoService notificacaoService) : IShareService
    {
        private readonly ShareService _original = original;
        private readonly ApplicationDbContext _context = context;
        private readonly INotificacaoService _notificacaoService = notificacaoService;

        public Task<List<VetProfile>> GetProfilesAsync(string userId) => _original.GetProfilesAsync(userId);

        public Task<List<Share>> GetSharesAsync(string userId) => _original.GetSharesAsync(userId);

        public Task<Share?> ValidateShareCode(string code, string vetId) => _original.ValidateShareCode(code, vetId);

        public Task<ShareCode> CreateShareCodeAsync(ShareCode model, string userId) => _original.CreateShareCodeAsync(model, userId);

        public async Task<Share> CreateShareAsync(Share model, string userId)
        {
            var share = await _original.CreateShareAsync(model, userId);

            var tutor = await NotificacaoHelper.NomeDoUsuarioAsync(_context, userId, "Um tutor");
            var pet = await NotificacaoHelper.NomeDoPetAsync(_context, share.PetId);
            await NotificacaoHelper.NotificarAsync(
                _notificacaoService,
                share.VetId,
                "Novo paciente compartilhado",
                $"{tutor} compartilhou o perfil de {pet} com você.",
                "compartilhamento",
                share.PetId);

            return share;
        }

        public async Task<bool> DeleteShareAsync(string id, string userId)
        {
            // Guarda os dados antes, porque depois de apagar não dá mais para saber quem avisar.
            var share = await _context.Shares.FirstOrDefaultAsync(s => s.Id == id);
            var vetId = share?.VetId;
            var tutorId = share?.TutorId;
            var petId = share?.PetId;

            var removido = await _original.DeleteShareAsync(id, userId);
            if (!removido || petId == null) return removido;

            var tutor = await NotificacaoHelper.NomeDoUsuarioAsync(_context, tutorId, "O tutor");
            var pet = await NotificacaoHelper.NomeDoPetAsync(_context, petId);
            await NotificacaoHelper.NotificarAsync(
                _notificacaoService,
                vetId,
                "Acesso removido",
                $"{tutor} removeu seu acesso ao perfil de {pet}.",
                "acesso_revogado",
                petId);

            return removido;
        }
    }
}
