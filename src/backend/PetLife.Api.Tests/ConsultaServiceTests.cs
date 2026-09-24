using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    public class MedicalEventServiceTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly MedicalEventService _service;

        public MedicalEventServiceTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _service = new MedicalEventService(_context);
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
            GC.SuppressFinalize(this);
        }

        [Fact]
        public async Task GetAllAsync_ComPetId_DeveFiltrarPorPet()
        {
            _context.MedicalEvents.AddRange(
                new MedicalEvent { PetId = "pet-1", UsuarioId = "u1", TipoEvento = "consulta", DataEvento = "2024-01-10" },
                new MedicalEvent { PetId = "pet-2", UsuarioId = "u1", TipoEvento = "cirurgia", DataEvento = "2024-02-10" }
            );
            await _context.SaveChangesAsync();

            var events = await _service.GetAllAsync("pet-1");

            Assert.Single(events);
        }

        [Fact]
        public async Task CreateAsync_DadosValidos_DeveSalvar()
        {
            var dto = new CreateMedicalEventDto
            {
                PetId = "pet-1",
                UsuarioId = "vet-1",
                PerfilAutor = "Veterinário",
                TipoEvento = "  consulta  ",
                DataEvento = "2024-05-01",
                Descricao = "  Retorno de rotina  "
            };

            var ev = await _service.CreateAsync(dto);

            Assert.Equal("consulta", ev.TipoEvento);
            Assert.Equal("Retorno de rotina", ev.Descricao);
            Assert.Equal("Veterinário", ev.PerfilAutor);
        }

        [Fact]
        public async Task CreateAsync_SemTipoEvento_DeveLancarArgumentException()
        {
            var dto = new CreateMedicalEventDto { PetId = "pet-1", UsuarioId = "u1", TipoEvento = "", DataEvento = "2024-05-01" };

            await Assert.ThrowsAsync<ArgumentException>(() => _service.CreateAsync(dto));
        }

        [Fact]
        public async Task UpdateAsync_AutorDiferente_DeveLancarUnauthorized()
        {
            var ev = new MedicalEvent { PetId = "pet-1", UsuarioId = "u1", TipoEvento = "consulta", DataEvento = "2024-01-01" };
            _context.MedicalEvents.Add(ev);
            await _context.SaveChangesAsync();

            var dto = new UpdateMedicalEventDto { SolicitanteId = "outro", Descricao = "hack" };

            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _service.UpdateAsync(ev.Id, dto));
        }

        [Fact]
        public async Task UpdateAsync_MesmoAutor_DeveAtualizar()
        {
            var ev = new MedicalEvent { PetId = "pet-1", UsuarioId = "u1", TipoEvento = "consulta", DataEvento = "2024-01-01" };
            _context.MedicalEvents.Add(ev);
            await _context.SaveChangesAsync();

            var dto = new UpdateMedicalEventDto { SolicitanteId = "u1", TipoEvento = "cirurgia" };
            var result = await _service.UpdateAsync(ev.Id, dto);

            Assert.NotNull(result);
            Assert.Equal("cirurgia", result.TipoEvento);
        }

        [Fact]
        public async Task DeleteAsync_AutorDiferente_DeveLancarUnauthorized()
        {
            var ev = new MedicalEvent { PetId = "pet-1", UsuarioId = "u1", TipoEvento = "consulta", DataEvento = "2024-01-01" };
            _context.MedicalEvents.Add(ev);
            await _context.SaveChangesAsync();

            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _service.DeleteAsync(ev.Id, "outro"));
        }

        [Fact]
        public async Task DeleteAsync_MesmoAutor_DeveRemover()
        {
            var ev = new MedicalEvent { PetId = "pet-1", UsuarioId = "u1", TipoEvento = "consulta", DataEvento = "2024-01-01" };
            _context.MedicalEvents.Add(ev);
            await _context.SaveChangesAsync();

            var result = await _service.DeleteAsync(ev.Id, "u1");

            Assert.True(result);
            Assert.Null(await _context.MedicalEvents.FindAsync(ev.Id));
        }
    }
}
