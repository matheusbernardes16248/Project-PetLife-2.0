using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    public class PetDiaryServiceTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly PetDiaryService _service;

        public PetDiaryServiceTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _service = new PetDiaryService(_context);
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
            GC.SuppressFinalize(this);
        }

        [Fact]
        public async Task GetAllAsync_SemFiltro_DeveRetornarTodosOrdenadosPorDataDecrescente()
        {
            _context.PetDiaries.AddRange(
                new PetDiaryEntry { PetId = "pet-1", DataRegistro = "2026-05-01T00:00:00.000Z", Registro = "Antigo" },
                new PetDiaryEntry { PetId = "pet-2", DataRegistro = "2026-09-01T00:00:00.000Z", Registro = "Mais recente" }
            );
            await _context.SaveChangesAsync();

            var entries = (await _service.GetAllAsync()).ToList();

            Assert.Equal(2, entries.Count);
            Assert.Equal("Mais recente", entries[0].Registro);
            Assert.Equal("Antigo", entries[1].Registro);
        }

        [Fact]
        public async Task GetAllAsync_ComPetId_DeveFiltrarPorPet()
        {
            _context.PetDiaries.AddRange(
                new PetDiaryEntry { PetId = "pet-1", DataRegistro = "2026-05-01T00:00:00.000Z", Registro = "Pet 1 - Reg 1" },
                new PetDiaryEntry { PetId = "pet-1", DataRegistro = "2026-06-01T00:00:00.000Z", Registro = "Pet 1 - Reg 2" },
                new PetDiaryEntry { PetId = "pet-2", DataRegistro = "2026-07-01T00:00:00.000Z", Registro = "Pet 2 - Reg 1" }
            );
            await _context.SaveChangesAsync();

            var entries = (await _service.GetAllAsync("pet-1")).ToList();

            Assert.Equal(2, entries.Count);
            Assert.All(entries, e => Assert.Equal("pet-1", e.PetId));
        }

        [Fact]
        public async Task GetByIdAsync_Existente_DeveRetornarRegistro()
        {
            var entry = new PetDiaryEntry
            {
                Id = "entry-1",
                PetId = "pet-1",
                DataRegistro = "2026-09-27T00:00:00.000Z",
                Registro = "Vômito após ração",
                Suspeita = "Intoxicação alimentar",
                Tags = new List<string> { "vomito", "alimentacao" }
            };
            _context.PetDiaries.Add(entry);
            await _context.SaveChangesAsync();

            var result = await _service.GetByIdAsync("entry-1");

            Assert.NotNull(result);
            Assert.Equal("entry-1", result.Id);
            Assert.Equal("Vômito após ração", result.Registro);
            Assert.Equal(2, result.Tags.Count);
        }

        [Fact]
        public async Task GetByIdAsync_NaoExistente_DeveRetornarNull()
        {
            var result = await _service.GetByIdAsync("inexistente");
            Assert.Null(result);
        }

        [Fact]
        public async Task CreateAsync_DadosValidos_DeveSalvarRegistro()
        {
            var dto = new CreatePetDiaryDto
            {
                PetId = "pet-123",
                UsuarioId = "user-abc",
                PerfilAutor = "tutor",
                DataRegistro = "2026-09-27T10:00:00.000Z",
                Tags = new List<string> { "vacina", "febre" },
                Registro = "Pet ficou febril após vacina antirrábica.",
                Suspeita = "Reação vacinal"
            };

            var created = await _service.CreateAsync(dto);

            Assert.NotNull(created.Id);
            Assert.Equal("pet-123", created.PetId);
            Assert.Equal("tutor", created.PerfilAutor);
            Assert.Equal("Pet ficou febril após vacina antirrábica.", created.Registro);
            Assert.Equal("Reação vacinal", created.Suspeita);
            Assert.Equal(2, created.Tags.Count);

            var dbEntry = await _context.PetDiaries.FirstOrDefaultAsync(d => d.Id == created.Id);
            Assert.NotNull(dbEntry);
        }

        [Fact]
        public async Task CreateAsync_SemPetId_DeveLancarArgumentException()
        {
            var dto = new CreatePetDiaryDto
            {
                PetId = "",
                DataRegistro = "2026-09-27T10:00:00.000Z",
                Registro = "Teste"
            };

            await Assert.ThrowsAsync<ArgumentException>(() => _service.CreateAsync(dto));
        }

        [Fact]
        public async Task CreateAsync_SemDataRegistro_DeveLancarArgumentException()
        {
            var dto = new CreatePetDiaryDto
            {
                PetId = "pet-1",
                DataRegistro = "",
                Registro = "Teste"
            };

            await Assert.ThrowsAsync<ArgumentException>(() => _service.CreateAsync(dto));
        }

        [Fact]
        public async Task CreateAsync_SemRegistro_DeveLancarArgumentException()
        {
            var dto = new CreatePetDiaryDto
            {
                PetId = "pet-1",
                DataRegistro = "2026-09-27T10:00:00.000Z",
                Registro = ""
            };

            await Assert.ThrowsAsync<ArgumentException>(() => _service.CreateAsync(dto));
        }

        [Fact]
        public async Task UpdateAsync_Existente_DeveAtualizarCampos()
        {
            var entry = new PetDiaryEntry
            {
                Id = "entry-update",
                PetId = "pet-1",
                DataRegistro = "2026-09-20T00:00:00.000Z",
                Registro = "Registro inicial",
                Tags = new List<string> { "inicial" }
            };
            _context.PetDiaries.Add(entry);
            await _context.SaveChangesAsync();

            var updateDto = new UpdatePetDiaryDto
            {
                Registro = "Registro atualizado",
                Suspeita = "Nova observação",
                Tags = new List<string> { "atualizado", "alerta" }
            };

            var updated = await _service.UpdateAsync("entry-update", updateDto);

            Assert.NotNull(updated);
            Assert.Equal("Registro atualizado", updated.Registro);
            Assert.Equal("Nova observação", updated.Suspeita);
            Assert.Equal(2, updated.Tags.Count);
            Assert.Contains("atualizado", updated.Tags);
        }

        [Fact]
        public async Task UpdateAsync_NaoExistente_DeveRetornarNull()
        {
            var updateDto = new UpdatePetDiaryDto { Registro = "Novo" };
            var result = await _service.UpdateAsync("nao-existe", updateDto);
            Assert.Null(result);
        }

        [Fact]
        public async Task DeleteAsync_Existente_DeveRemoverRegistro()
        {
            var entry = new PetDiaryEntry
            {
                Id = "entry-delete",
                PetId = "pet-1",
                DataRegistro = "2026-09-20T00:00:00.000Z",
                Registro = "Para deletar"
            };
            _context.PetDiaries.Add(entry);
            await _context.SaveChangesAsync();

            var result = await _service.DeleteAsync("entry-delete");

            Assert.True(result);
            var inDb = await _context.PetDiaries.FirstOrDefaultAsync(d => d.Id == "entry-delete");
            Assert.Null(inDb);
        }

        [Fact]
        public async Task DeleteAsync_NaoExistente_DeveRetornarFalse()
        {
            var result = await _service.DeleteAsync("inexistente");
            Assert.False(result);
        }
    }
}
