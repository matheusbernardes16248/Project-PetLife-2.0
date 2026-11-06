using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    public class ConsultaServiceComNotificacaoTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly NotificacaoServiceFake _notificacoes = new();
        private readonly ConsultaServiceComNotificacao _service;

        public ConsultaServiceComNotificacaoTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _service = new ConsultaServiceComNotificacao(new ConsultaService(_context), _context, _notificacoes);

            _context.Pets.Add(new Pet { Id = "pet-1", Nome = "Rex", Especie = "Cão", TutorId = "tutor-1" });
            _context.Users.AddRange(
                new User { Id = "vet-1", Name = "Vet Teste", UserName = "vet1@test.com", Email = "vet1@test.com" },
                new User { Id = "tutor-1", Name = "Tutor Teste", UserName = "tutor1@test.com", Email = "tutor1@test.com" }
            );
            _context.SaveChanges();
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
            GC.SuppressFinalize(this);
        }

        // Consulta agendada pelo tutor com o vet-1 para 20/11/2026 às 14:30.
        private static CreateConsultaDto ConsultaDoTutor(StatusConsulta? status = null) => new()
        {
            PetId = "pet-1",
            TutorId = "tutor-1",
            VeterinarioId = "vet-1",
            AutorId = "tutor-1",
            OrigemRegistro = OrigemRegistro.TUTOR,
            TipoAtendimento = "consulta",
            Data = "2026-11-20",
            Hora = "14:30",
            Status = status
        };

        // A mesma consulta, mas registrada pelo veterinário.
        private static CreateConsultaDto ConsultaDoVet(StatusConsulta? status = null)
        {
            var dto = ConsultaDoTutor(status);
            dto.AutorId = "vet-1";
            dto.TutorId = null;
            dto.OrigemRegistro = OrigemRegistro.VETERINARIO;
            return dto;
        }

        [Fact]
        public async Task CreateAsync_TutorAgenda_NotificaSoOVeterinario()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("consulta_agendada", chamada.Tipo);
            Assert.Equal(consulta.Id, chamada.ReferenciaId);
            Assert.Equal("Tutor Teste agendou consulta para Rex em 20/11/2026 às 14:30.", chamada.Mensagem);
        }

        [Fact]
        public async Task CreateAsync_VetAgenda_NotificaSoOTutor()
        {
            await _service.CreateAsync(ConsultaDoVet());

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("consulta_agendada", chamada.Tipo);
            Assert.Equal("Vet Teste agendou consulta para Rex em 20/11/2026 às 14:30.", chamada.Mensagem);
        }

        [Fact]
        public async Task CreateAsync_VetRegistraConsultaRealizada_NotificaOTutor()
        {
            await _service.CreateAsync(ConsultaDoVet(StatusConsulta.REALIZADA));

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("consulta_registrada", chamada.Tipo);
            Assert.Equal("Nova consulta no prontuário", chamada.Titulo);
            Assert.Equal("Vet Teste registrou consulta de Rex em 20/11/2026 às 14:30.", chamada.Mensagem);
        }

        [Fact]
        public async Task CreateAsync_TutorRegistraConsultaRealizada_NaoNotifica()
        {
            await _service.CreateAsync(ConsultaDoTutor(StatusConsulta.REALIZADA));

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task UpdateAsync_TutorCancela_NotificaOVeterinario()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());
            _notificacoes.Chamadas.Clear();

            await _service.UpdateAsync(consulta.Id, new UpdateConsultaDto
            {
                SolicitanteId = "tutor-1",
                Status = StatusConsulta.CANCELADA
            });

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("consulta_cancelada", chamada.Tipo);
            Assert.Equal("A consulta de Rex em 20/11/2026 às 14:30 foi cancelada.", chamada.Mensagem);
        }

        [Fact]
        public async Task UpdateAsync_SemCancelar_NaoNotifica()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());
            _notificacoes.Chamadas.Clear();

            await _service.UpdateAsync(consulta.Id, new UpdateConsultaDto
            {
                SolicitanteId = "tutor-1",
                Motivo = "Retorno"
            });

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task UpdateAsync_TutorRemarca_NotificaOVeterinario()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());
            _notificacoes.Chamadas.Clear();

            await _service.UpdateAsync(consulta.Id, new UpdateConsultaDto
            {
                SolicitanteId = "tutor-1",
                Data = "2026-11-21",
                Hora = "09:00"
            });

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("consulta_remarcada", chamada.Tipo);
            Assert.Equal("A consulta de Rex foi remarcada para 21/11/2026 às 09:00.", chamada.Mensagem);
        }

        [Fact]
        public async Task UpdateAsync_VetConfirma_NotificaOTutor()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());
            _notificacoes.Chamadas.Clear();

            await _service.UpdateAsync(consulta.Id, new UpdateConsultaDto
            {
                SolicitanteId = "vet-1",
                Status = StatusConsulta.CONFIRMADA
            });

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("consulta_confirmada", chamada.Tipo);
            Assert.Equal("Consulta confirmada", chamada.Titulo);
            Assert.Equal("A consulta de Rex em 20/11/2026 às 14:30 foi confirmada.", chamada.Mensagem);
        }

        [Fact]
        public async Task UpdateAsync_VetRecusa_NotificaOTutor()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());
            _notificacoes.Chamadas.Clear();

            await _service.UpdateAsync(consulta.Id, new UpdateConsultaDto
            {
                SolicitanteId = "vet-1",
                Status = StatusConsulta.CANCELADA
            });

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("consulta_recusada", chamada.Tipo);
            Assert.Equal("O veterinário recusou a consulta de Rex em 20/11/2026 às 14:30.", chamada.Mensagem);
        }

        // ---------- Regras do pedido do tutor (vet confirma, tutor segue as etapas) ----------

        private async Task<Consulta> PedidoConfirmadoAsync(string data)
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());
            consulta.Status = StatusConsulta.CONFIRMADA;
            consulta.Data = data;
            await _context.SaveChangesAsync();
            _notificacoes.Chamadas.Clear();
            return consulta;
        }

        [Fact]
        public async Task UpdateAsync_VetMudaOutroCampo_DeveLancarUnauthorized()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());

            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _service.UpdateAsync(consulta.Id,
                new UpdateConsultaDto { SolicitanteId = "vet-1", Motivo = "outro" }));
        }

        [Fact]
        public async Task UpdateAsync_VetMarcaRealizada_DeveLancarUnauthorized()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());

            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _service.UpdateAsync(consulta.Id,
                new UpdateConsultaDto { SolicitanteId = "vet-1", Status = StatusConsulta.REALIZADA }));
        }

        [Fact]
        public async Task UpdateAsync_TutorConfirmaComVetEscolhido_DeveLancarUnauthorized()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());

            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _service.UpdateAsync(consulta.Id,
                new UpdateConsultaDto { SolicitanteId = "tutor-1", Status = StatusConsulta.CONFIRMADA }));
        }

        [Fact]
        public async Task UpdateAsync_TutorMarcaRealizadaAntesDoVetConfirmar_DeveLancarUnauthorized()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());

            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _service.UpdateAsync(consulta.Id,
                new UpdateConsultaDto { SolicitanteId = "tutor-1", Status = StatusConsulta.REALIZADA }));
        }

        [Fact]
        public async Task UpdateAsync_TutorRemarcaConsultaConfirmada_VoltaParaSolicitadaEAvisaOVet()
        {
            var consulta = await PedidoConfirmadoAsync("2026-11-20");

            var result = await _service.UpdateAsync(consulta.Id, new UpdateConsultaDto
            {
                SolicitanteId = "tutor-1",
                Data = "2026-11-25",
                Status = StatusConsulta.CONFIRMADA
            });

            Assert.Equal(StatusConsulta.SOLICITADA, result!.Status);
            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("consulta_remarcada", chamada.Tipo);
        }

        [Fact]
        public async Task UpdateAsync_TutorMarcaRealizadaDepoisDaData_DevePermitir()
        {
            var ontem = DateTime.UtcNow.AddDays(-2).ToString("yyyy-MM-dd");
            var consulta = await PedidoConfirmadoAsync(ontem);

            var result = await _service.UpdateAsync(consulta.Id,
                new UpdateConsultaDto { SolicitanteId = "tutor-1", Status = StatusConsulta.REALIZADA });

            Assert.Equal(StatusConsulta.REALIZADA, result!.Status);
        }

        [Fact]
        public async Task UpdateAsync_TutorMarcaRealizadaAntesDaData_DeveLancarUnauthorized()
        {
            var futuro = DateTime.UtcNow.AddDays(10).ToString("yyyy-MM-dd");
            var consulta = await PedidoConfirmadoAsync(futuro);

            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _service.UpdateAsync(consulta.Id,
                new UpdateConsultaDto { SolicitanteId = "tutor-1", Status = StatusConsulta.NAO_COMPARECEU }));
        }

        [Fact]
        public async Task DeleteAsync_TutorExcluiConsultaAgendada_NotificaOVeterinario()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor());
            _notificacoes.Chamadas.Clear();

            var removida = await _service.DeleteAsync(consulta.Id, "tutor-1");

            Assert.True(removida);
            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("consulta_cancelada", chamada.Tipo);
        }

        [Fact]
        public async Task DeleteAsync_ConsultaRealizada_LancaErroENaoNotifica()
        {
            var consulta = await _service.CreateAsync(ConsultaDoTutor(StatusConsulta.REALIZADA));

            await Assert.ThrowsAsync<InvalidOperationException>(() => _service.DeleteAsync(consulta.Id, "tutor-1"));
            Assert.Empty(_notificacoes.Chamadas);
        }
    }
}
