using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    // Avisos de tratamento prescrito (tutor) e de suspeita no diário (vets que acompanham o pet).
    public class TratamentoEDiarioComNotificacaoTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly NotificacaoServiceFake _notificacoes = new();
        private readonly TreatmentServiceComNotificacao _tratamentos;
        private readonly PetDiaryServiceComNotificacao _diario;

        public TratamentoEDiarioComNotificacaoTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _tratamentos = new TreatmentServiceComNotificacao(new TreatmentService(_context), _context, _notificacoes);
            _diario = new PetDiaryServiceComNotificacao(new PetDiaryService(_context), _context, _notificacoes);

            _context.Pets.Add(new Pet { Id = "pet-1", Nome = "Rex", Especie = "Cão", TutorId = "tutor-1" });
            _context.Users.AddRange(
                new User { Id = "vet-1", Name = "Dra. Paula", UserName = "vet1@test.com", Email = "vet1@test.com" },
                new User { Id = "tutor-1", Name = "Ana Souza", UserName = "tutor1@test.com", Email = "tutor1@test.com" }
            );
            _context.SaveChanges();
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
            GC.SuppressFinalize(this);
        }

        // ---------- Tratamento ----------

        [Fact]
        public async Task Tratamento_PrescritoPeloVet_AvisaOTutor()
        {
            await _tratamentos.CreateAsync(new Treatment
            {
                PetId = "pet-1",
                VeterinarioId = "vet-1",
                Medicamento = "Amoxicilina",
                Dose = "1 comprimido",
                FrequenciaHoras = 8,
                DataInicio = "2026-11-20"
            });

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("tratamento_prescrito", chamada.Tipo);
            Assert.Equal("pet-1", chamada.ReferenciaId);
            Assert.Equal("Dra. Paula prescreveu Amoxicilina (1 comprimido), a cada 8h para Rex.", chamada.Mensagem);
        }

        [Fact]
        public async Task Tratamento_CadastradoPeloTutor_NaoAvisa()
        {
            await _tratamentos.CreateAsync(new Treatment
            {
                PetId = "pet-1",
                Medicamento = "Vitamina",
                DataInicio = "2026-11-20"
            });

            Assert.Empty(_notificacoes.Chamadas);
        }

        // ---------- Diário ----------

        private Task<PetDiaryEntry> RegistrarNoDiario(string? suspeita) =>
            _diario.CreateAsync(new CreatePetDiaryDto
            {
                PetId = "pet-1",
                DataRegistro = "2026-11-20",
                Registro = "Não quis comer hoje.",
                Suspeita = suspeita
            }, "tutor-1");

        [Fact]
        public async Task Diario_ComSuspeita_AvisaOsVetsQueAcompanhamOPet()
        {
            _context.Shares.Add(new Share { Id = "share-1", PetId = "pet-1", VetId = "vet-1", TutorId = "tutor-1" });
            await _context.SaveChangesAsync();

            await RegistrarNoDiario("vômito");

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("diario_suspeita", chamada.Tipo);
            Assert.Equal("pet-1", chamada.ReferenciaId);
            Assert.Equal("Ana Souza registrou no diário de Rex: suspeita de vômito.", chamada.Mensagem);
        }

        [Fact]
        public async Task Diario_SemSuspeita_NaoAvisa()
        {
            _context.Shares.Add(new Share { Id = "share-1", PetId = "pet-1", VetId = "vet-1", TutorId = "tutor-1" });
            await _context.SaveChangesAsync();

            await RegistrarNoDiario(null);

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Diario_ComSuspeitaMasSemVet_NaoAvisa()
        {
            await RegistrarNoDiario("febre");

            Assert.Empty(_notificacoes.Chamadas);
        }
    }
}
