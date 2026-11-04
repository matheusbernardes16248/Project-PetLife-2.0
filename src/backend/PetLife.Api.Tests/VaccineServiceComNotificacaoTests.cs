using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    public class VaccineServiceComNotificacaoTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly NotificacaoServiceFake _notificacoes = new();
        private readonly VaccineServiceComNotificacao _service;

        public VaccineServiceComNotificacaoTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _service = new VaccineServiceComNotificacao(new VaccineService(_context), _context, _notificacoes);

            _context.Pets.Add(new Pet { Id = "pet-1", Nome = "Rex", Especie = "Cão", TutorId = "tutor-1" });
            _context.Users.Add(new User { Id = "vet-1", Name = "Dra. Paula", UserName = "vet1@test.com", Email = "vet1@test.com" });
            _context.SaveChanges();
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
            GC.SuppressFinalize(this);
        }

        [Fact]
        public async Task CreateAsync_PeloVeterinario_NotificaOTutor()
        {
            var vacina = await _service.CreateAsync(new CreateVaccineDto
            {
                PetId = "pet-1",
                VeterinarioId = "vet-1",
                Tipo = "V8",
                DataAplicacao = "2026-11-01",
                IntervaloReforcoDias = 365,
                OrigemRegistro = OrigemRegistro.VETERINARIO
            });

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("vacina_registrada", chamada.Tipo);
            Assert.Equal(vacina.Id, chamada.ReferenciaId);
            Assert.Equal("Dra. Paula registrou a vacina V8 de Rex. Próxima dose em 01/11/2027.", chamada.Mensagem);
        }

        [Fact]
        public async Task CreateAsync_PeloTutor_NaoNotifica()
        {
            await _service.CreateAsync(new CreateVaccineDto
            {
                PetId = "pet-1",
                Tipo = "V8",
                DataAplicacao = "2024-01-10",
                OrigemRegistro = OrigemRegistro.TUTOR
            });

            Assert.Empty(_notificacoes.Chamadas);
        }
    }
}
