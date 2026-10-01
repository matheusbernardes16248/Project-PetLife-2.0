using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    public class EventoRotinaServiceTests
    {
        [Fact]
        public async Task CreateAsync_SalvaEventoNoBanco()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
            using var context = new ApplicationDbContext(options);
            var service = new EventoRotinaService(context, new NotificacaoServiceFake());

            var evento = new EventoRotina
            {
                UserId = "user-1",
                PetId = "pet-1",
                Tipo = "vacina",
                DataHora = DateTime.UtcNow.AddDays(3),
                Recorrente = true,
                IntervaloDias = 365
            };

            var result = await service.CreateAsync(evento);

            Assert.Equal("vacina", result.Tipo);
            Assert.Equal(1, await context.EventosRotina.CountAsync());
        }

        [Fact]
        public async Task DeleteAsync_RemoveEventoExistente()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
            using var context = new ApplicationDbContext(options);
            var service = new EventoRotinaService(context, new NotificacaoServiceFake());

            var evento = await service.CreateAsync(new EventoRotina { UserId = "user-1", PetId = "pet-1", Tipo = "banho", DataHora = DateTime.UtcNow });

            var apagado = await service.DeleteAsync(evento.Id);

            Assert.True(apagado);
            Assert.Equal(0, await context.EventosRotina.CountAsync());
        }
    }

    public class NotificacaoServiceFake : INotificacaoService
    {
        public Task CriarAsync(string userId, string titulo, string mensagem, string tipo, string? referenciaId) => Task.CompletedTask;
        public Task<IEnumerable<Notificacao>> GetByUserAsync(string userId) => Task.FromResult<IEnumerable<Notificacao>>(new List<Notificacao>());
        public Task<bool> MarcarComoLidaAsync(string id) => Task.FromResult(true);
        public Task<bool> DeleteAsync(string id) => Task.FromResult(true);
        public Task<ConfiguracaoNotificacao> ObterPreferenciasAsync(string userId) => Task.FromResult(new ConfiguracaoNotificacao { UserId = userId });
        public Task<ConfiguracaoNotificacao> SalvarPreferenciasAsync(ConfiguracaoNotificacao config) => Task.FromResult(config);
    }
}