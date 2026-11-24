using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    public class ShareServiceComNotificacaoTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly NotificacaoServiceFake _notificacoes = new();
        private readonly ShareServiceComNotificacao _service;

        public ShareServiceComNotificacaoTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _service = new ShareServiceComNotificacao(new ShareService(_context), _context, _notificacoes);

            _context.Users.Add(new User { Id = "tutor-1", Name = "Ana Souza" });
            _context.Pets.Add(new Pet { Id = "pet-1", Nome = "Lulu", Especie = "Gato", TutorId = "tutor-1" });
            _context.SaveChanges();
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
            GC.SuppressFinalize(this);
        }

        [Fact]
        public async Task CreateShareAsync_NotificaOVeterinario()
        {
            var share = await _service.CreateShareAsync(new Share { PetId = "pet-1", VetId = "vet-1" }, "tutor-1");

            Assert.NotNull(await _context.Shares.FirstOrDefaultAsync(s => s.Id == share.Id));
            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("compartilhamento", chamada.Tipo);
            Assert.Equal("pet-1", chamada.ReferenciaId);
            Assert.Equal("Ana Souza compartilhou o perfil de Lulu com você.", chamada.Mensagem);
        }

        [Fact]
        public async Task DeleteShareAsync_NotificaOVeterinarioQuePerdeuOAcesso()
        {
            _context.Shares.Add(new Share { Id = "share-1", PetId = "pet-1", VetId = "vet-1", TutorId = "tutor-1" });
            await _context.SaveChangesAsync();

            var removido = await _service.DeleteShareAsync("share-1", "tutor-1");

            Assert.True(removido);
            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("acesso_revogado", chamada.Tipo);
            Assert.Equal("Ana Souza removeu seu acesso ao perfil de Lulu.", chamada.Mensagem);
        }

        [Fact]
        public async Task DeleteShareAsync_Inexistente_NaoNotifica()
        {
            var removido = await _service.DeleteShareAsync("nao-existe", "tutor-1");

            Assert.False(removido);
            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task ValidateShareCode_NaoNotifica()
        {
            _context.ShareCodes.Add(new ShareCode
            {
                Code = "ABC123",
                PetId = "pet-1",
                TutorId = "tutor-1",
                ExpiresAt = DateTime.UtcNow.AddMinutes(10)
            });
            await _context.SaveChangesAsync();

            await _service.ValidateShareCode("ABC123", "vet-1");

            Assert.Empty(_notificacoes.Chamadas);
        }
    }
}
