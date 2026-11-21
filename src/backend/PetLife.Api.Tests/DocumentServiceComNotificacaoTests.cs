using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    public class DocumentServiceComNotificacaoTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly NotificacaoServiceFake _notificacoes = new();
        private readonly DocumentServiceComNotificacao _service;

        public DocumentServiceComNotificacaoTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _service = new DocumentServiceComNotificacao(new DocumentService(_context), _context, _notificacoes);

            _context.Pets.Add(new Pet { Id = "pet-1", Nome = "Rex", Especie = "Cão", TutorId = "tutor-1" });
            _context.Users.AddRange(
                new User { Id = "vet-1", Name = "Vet Teste", UserName = "vet1@test.com", Email = "vet1@test.com" },
                new User { Id = "tutor-1", Name = "Ana Souza", UserName = "tutor1@test.com", Email = "tutor1@test.com" }
            );
            _context.Consultas.Add(new Consulta { Id = "consulta-123", PetId = "pet-1", AutorId = "vet-1", TipoAtendimento = "consulta", Data = "2024-01-01" });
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
            var documento = await _service.CreateAsync(new CreateDocumentDto
            {
                PetId = "pet-1",
                UsuarioId = "vet-1",
                PerfilAutor = "Veterinário",
                Titulo = "Laudo de raio-X",
                ArquivoUrl = "https://cloud/laudo.pdf"
            });

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("documento_adicionado", chamada.Tipo);
            Assert.Equal(documento.Id, chamada.ReferenciaId);
            Assert.Equal("Vet Teste adicionou \"Laudo de raio-X\" ao prontuário de Rex.", chamada.Mensagem);
        }

        [Fact]
        public async Task CreateAsync_PeloTutor_SemVetCompartilhado_NaoNotifica()
        {
            await _service.CreateAsync(new CreateDocumentDto
            {
                PetId = "pet-1",
                UsuarioId = "tutor-1",
                PerfilAutor = "Tutor",
                Titulo = "Receita",
                ArquivoUrl = "https://cloud/receita.pdf"
            });

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task CreateAsync_PeloTutor_AvisaOsVetsQueAcompanhamOPet()
        {
            _context.Shares.Add(new Share { Id = "share-1", PetId = "pet-1", VetId = "vet-1", TutorId = "tutor-1" });
            await _context.SaveChangesAsync();

            await _service.CreateAsync(new CreateDocumentDto
            {
                PetId = "pet-1",
                UsuarioId = "tutor-1",
                PerfilAutor = "Tutor",
                Titulo = "Exame de sangue",
                ArquivoUrl = "https://cloud/exame.pdf"
            });

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("documento_tutor", chamada.Tipo);
            Assert.Equal("pet-1", chamada.ReferenciaId);
            Assert.Equal("Ana Souza adicionou \"Exame de sangue\" ao prontuário de Rex.", chamada.Mensagem);
        }

        [Fact]
        public async Task CreateAsync_AnexoDeConsulta_NaoNotifica()
        {
            await _service.CreateAsync(new CreateDocumentDto
            {
                PetId = "pet-1",
                UsuarioId = "vet-1",
                ConsultaId = "consulta-123",
                Titulo = "Anexo",
                ArquivoUrl = "https://cloud/anexo.pdf"
            });

            Assert.Empty(_notificacoes.Chamadas);
        }
    }
}
