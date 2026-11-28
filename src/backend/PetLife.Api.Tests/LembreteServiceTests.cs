using Microsoft.EntityFrameworkCore;
using Moq;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    public class LembreteServiceTests : IDisposable
    {
        // 15/11/2026 às 12:00 no horário de Brasília (15:00 UTC).
        private static readonly DateTime Agora = new(2026, 11, 15, 15, 0, 0, DateTimeKind.Utc);

        private readonly ApplicationDbContext _context;
        private readonly NotificacaoServiceFake _notificacoes = new();
        private readonly LembreteService _service;

        public LembreteServiceTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _service = new LembreteService(_context, _notificacoes);

            _context.Pets.Add(new Pet { Id = "pet-1", Nome = "Rex", Especie = "Cão", TutorId = "tutor-1" });
            _context.SaveChanges();
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
            GC.SuppressFinalize(this);
        }

        private void AdicionarVacina(string proximaDose, bool alertaReforco = true)
        {
            _context.Vaccines.Add(new Vaccine
            {
                Id = "vacina-1",
                PetId = "pet-1",
                Tipo = "V8",
                DataAplicacao = "2025-11-20",
                DataProximaDose = proximaDose,
                AlertaReforco = alertaReforco
            });
            _context.SaveChanges();
        }

        private void AdicionarEvento(DateTime dataHoraUtc, string status = "agendado")
        {
            _context.EventosRotina.Add(new EventoRotina
            {
                Id = "evento-1",
                UserId = "tutor-1",
                PetId = "pet-1",
                Tipo = "banho",
                DataHora = dataHoraUtc,
                Status = status
            });
            _context.SaveChanges();
        }

        // ---------- Vacinas ----------

        [Fact]
        public async Task Vacina_VenceEmCincoDias_AvisaOTutor()
        {
            AdicionarVacina("2026-11-20");

            var criados = await _service.GerarLembretesAsync(Agora);

            Assert.Equal(1, criados);
            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("lembrete_vacina", chamada.Tipo);
            Assert.Equal("vacina-1", chamada.ReferenciaId);
            Assert.Equal("A vacina V8 de Rex vence em 5 dias (20/11).", chamada.Mensagem);
        }

        [Fact]
        public async Task Vacina_VenceHoje_AvisaComHoje()
        {
            AdicionarVacina("2026-11-15");

            await _service.GerarLembretesAsync(Agora);

            Assert.Equal("A vacina V8 de Rex vence hoje (15/11).", Assert.Single(_notificacoes.Chamadas).Mensagem);
        }

        [Fact]
        public async Task Vacina_ForaDoPrazoDeSeteDias_NaoAvisa()
        {
            AdicionarVacina("2026-12-15");

            Assert.Equal(0, await _service.GerarLembretesAsync(Agora));
            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Vacina_JaVencida_AvisaQueVenceu()
        {
            AdicionarVacina("2026-11-14");

            await _service.GerarLembretesAsync(Agora);

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("lembrete_vacina_vencida", chamada.Tipo);
            Assert.Equal("A vacina V8 de Rex venceu em 14/11. Agende o reforço.", chamada.Mensagem);
        }

        [Fact]
        public async Task Vacina_VencidaHaMaisDeTrintaDias_NaoAvisa()
        {
            AdicionarVacina("2026-10-01");

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Vacina_VencidaMasJaTomouDoseNova_NaoAvisa()
        {
            AdicionarVacina("2026-11-14");
            _context.Vaccines.Add(new Vaccine
            {
                Id = "vacina-2",
                PetId = "pet-1",
                Tipo = "V8",
                DataAplicacao = "2026-11-14",
                DataProximaDose = "2027-11-14"
            });
            await _context.SaveChangesAsync();

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Vacina_ComAlertaDesligado_NaoAvisa()
        {
            AdicionarVacina("2026-11-20", alertaReforco: false);

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Vacina_JaLembrada_NaoRepete()
        {
            AdicionarVacina("2026-11-20");
            _context.Notificacoes.Add(new Notificacao
            {
                Id = "ja-enviada",
                UserId = "tutor-1",
                Tipo = "lembrete_vacina",
                ReferenciaId = "vacina-1",
                Canal = "push"
            });
            await _context.SaveChangesAsync();

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        // ---------- Eventos de rotina ----------

        [Fact]
        public async Task Evento_NasProximas24Horas_AvisaODono()
        {
            // 16/11 às 10:00 no horário de Brasília.
            AdicionarEvento(new DateTime(2026, 11, 16, 13, 0, 0, DateTimeKind.Utc));

            var criados = await _service.GerarLembretesAsync(Agora);

            Assert.Equal(1, criados);
            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("lembrete_evento", chamada.Tipo);
            Assert.Equal("evento-1", chamada.ReferenciaId);
            Assert.Equal("Lembrete: banho de Rex amanhã às 10:00.", chamada.Mensagem);
        }

        [Fact]
        public async Task Evento_MaisTardeNoMesmoDia_AvisaComHoje()
        {
            // 15/11 às 18:30 no horário de Brasília.
            AdicionarEvento(new DateTime(2026, 11, 15, 21, 30, 0, DateTimeKind.Utc));

            await _service.GerarLembretesAsync(Agora);

            Assert.Equal("Lembrete: banho de Rex hoje às 18:30.", Assert.Single(_notificacoes.Chamadas).Mensagem);
        }

        [Fact]
        public async Task Evento_DaquiATresDias_NaoAvisa()
        {
            AdicionarEvento(Agora.AddDays(3));

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Evento_QueJaPassou_NaoAvisa()
        {
            AdicionarEvento(Agora.AddHours(-2));

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Evento_Cancelado_NaoAvisa()
        {
            AdicionarEvento(Agora.AddHours(5), status: "cancelado");

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Evento_QueRepete_AvisaAProximaVez()
        {
            // Vermífugo a cada 30 dias; a primeira vez foi há 30 dias, a próxima é daqui a 5 horas.
            _context.EventosRotina.Add(new EventoRotina
            {
                Id = "evento-rep",
                UserId = "tutor-1",
                PetId = "pet-1",
                Tipo = "vermífugo",
                DataHora = Agora.AddDays(-30).AddHours(5),
                Recorrente = true,
                IntervaloDias = 30
            });
            await _context.SaveChangesAsync();

            await _service.GerarLembretesAsync(Agora);

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("lembrete_evento", chamada.Tipo);
            Assert.Equal("Lembrete: vermífugo de Rex hoje às 17:00.", chamada.Mensagem);
        }

        [Fact]
        public async Task Evento_QueRepete_NaoAvisaDuasVezes_EAvisaNaProximaVez()
        {
            _context.EventosRotina.Add(new EventoRotina
            {
                Id = "evento-rep",
                UserId = "tutor-1",
                PetId = "pet-1",
                Tipo = "vermífugo",
                DataHora = Agora.AddDays(-30).AddHours(5),
                Recorrente = true,
                IntervaloDias = 30
            });
            // Aviso desta vez já criado.
            _context.Notificacoes.Add(new Notificacao
            {
                Id = "aviso-1",
                UserId = "tutor-1",
                Tipo = "lembrete_evento",
                ReferenciaId = "evento-rep",
                DataHora = Agora,
                Canal = "push"
            });
            await _context.SaveChangesAsync();

            // Mesma vez: não avisa de novo.
            await _service.GerarLembretesAsync(Agora);
            Assert.Empty(_notificacoes.Chamadas);

            // Próxima vez (30 dias depois): avisa.
            await _service.GerarLembretesAsync(Agora.AddDays(30));
            Assert.Single(_notificacoes.Chamadas);
        }

        // ---------- Pedido de consulta sem resposta ----------

        [Fact]
        public async Task PedidoDeConsulta_SemRespostaHaMaisDeUmDia_AvisaOVet()
        {
            _context.Consultas.Add(new Consulta
            {
                Id = "consulta-1",
                PetId = "pet-1",
                VeterinarioId = "vet-1",
                AutorId = "tutor-1",
                TipoAtendimento = "consulta",
                Data = "2026-11-20",
                Hora = "10:00",
                Status = StatusConsulta.SOLICITADA,
                CriadoEm = Agora.AddHours(-30)
            });
            await _context.SaveChangesAsync();

            await _service.GerarLembretesAsync(Agora);

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("vet-1", chamada.UserId);
            Assert.Equal("lembrete_pedido_consulta", chamada.Tipo);
            Assert.Equal("O pedido de consulta de Rex para 20/11/2026 às 10:00 ainda está sem resposta.", chamada.Mensagem);
        }

        // ---------- Consultas confirmadas ----------

        private void AdicionarConsultaConfirmada(string data, string hora)
        {
            _context.Consultas.Add(new Consulta
            {
                Id = "consulta-2",
                PetId = "pet-1",
                VeterinarioId = "vet-1",
                AutorId = "tutor-1",
                TipoAtendimento = "consulta",
                Data = data,
                Hora = hora,
                Status = StatusConsulta.CONFIRMADA,
                CriadoEm = Agora.AddDays(-2)
            });
            _context.SaveChanges();
        }

        [Fact]
        public async Task ConsultaConfirmada_NoDia_AvisaOTutor()
        {
            // Agora são 12:00; a consulta é hoje às 18:00 (ainda longe para avisar o vet).
            AdicionarConsultaConfirmada("2026-11-15", "18:00");

            await _service.GerarLembretesAsync(Agora);

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("lembrete_consulta_dia", chamada.Tipo);
            Assert.Equal("consulta-2", chamada.ReferenciaId);
            Assert.Equal("A consulta de Rex é hoje às 18:00.", chamada.Mensagem);
        }

        [Fact]
        public async Task ConsultaConfirmada_NaHoraAnterior_AvisaOVet()
        {
            // Agora são 12:00; a consulta é às 12:40: avisa o tutor (é hoje) e o vet (falta menos de 1 hora).
            AdicionarConsultaConfirmada("2026-11-15", "12:40");

            await _service.GerarLembretesAsync(Agora);

            Assert.Equal(2, _notificacoes.Chamadas.Count);
            var doVet = Assert.Single(_notificacoes.Chamadas, c => c.UserId == "vet-1");
            Assert.Equal("lembrete_consulta_hora", doVet.Tipo);
            Assert.Equal("Você tem uma consulta de Rex às 12:40.", doVet.Mensagem);
        }

        [Fact]
        public async Task ConsultaConfirmada_EmOutroDia_NaoAvisa()
        {
            AdicionarConsultaConfirmada("2026-11-18", "10:00");

            Assert.Equal(0, await _service.GerarLembretesAsync(Agora));
            Assert.Empty(_notificacoes.Chamadas);
        }

        // ---------- Tratamentos ----------

        private void AdicionarTratamento(string inicio, int? frequenciaHoras, string? fim)
        {
            _context.Treatments.Add(new Treatment
            {
                Id = "tratamento-1",
                PetId = "pet-1",
                Medicamento = "Amoxicilina",
                Dose = "1 comprimido",
                FrequenciaHoras = frequenciaHoras,
                DataInicio = inicio,
                DataFim = fim,
                Ativo = true
            });
            _context.SaveChanges();
        }

        [Fact]
        public async Task Tratamento_DoseDaquiADezMinutos_AvisaOTutor()
        {
            // De 8 em 8 horas a partir das 04:10: a próxima dose é 12:10 (agora são 12:00).
            AdicionarTratamento("2026-11-15T04:10", 8, "2026-11-20");

            await _service.GerarLembretesAsync(Agora);

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("tutor-1", chamada.UserId);
            Assert.Equal("lembrete_dose", chamada.Tipo);
            Assert.Equal("Dose de Amoxicilina (1 comprimido) de Rex às 12:10.", chamada.Mensagem);
        }

        [Fact]
        public async Task Tratamento_DoseDaquiATresHoras_AindaNaoAvisa()
        {
            AdicionarTratamento("2026-11-15T15:00", 8, "2026-11-30");

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Tratamento_TerminaAmanha_AvisaOTutor()
        {
            AdicionarTratamento("2026-11-10", null, "2026-11-16");

            await _service.GerarLembretesAsync(Agora);

            var chamada = Assert.Single(_notificacoes.Chamadas);
            Assert.Equal("lembrete_tratamento_fim", chamada.Tipo);
            Assert.Equal("O tratamento com Amoxicilina de Rex termina amanhã (16/11).", chamada.Mensagem);
        }

        [Fact]
        public async Task Tratamento_MesmaDose_NaoAvisaDuasVezes()
        {
            AdicionarTratamento("2026-11-15T04:10", 8, "2026-11-20");
            _context.Notificacoes.Add(new Notificacao
            {
                Id = "aviso-dose",
                UserId = "tutor-1",
                Tipo = "lembrete_dose",
                ReferenciaId = "tratamento-1",
                DataHora = Agora,
                Canal = "push"
            });
            await _context.SaveChangesAsync();

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        [Fact]
        public async Task Tratamento_Encerrado_NaoAvisa()
        {
            // Dose daqui a 10 minutos e fim amanhã, mas o tratamento não está mais ativo.
            AdicionarTratamento("2026-11-15T04:10", 8, "2026-11-16");
            var tratamento = await _context.Treatments.FirstAsync();
            tratamento.Ativo = false;
            await _context.SaveChangesAsync();

            await _service.GerarLembretesAsync(Agora);

            Assert.Empty(_notificacoes.Chamadas);
        }

        // ---------- Sem repetição, com o serviço de notificação real ----------

        [Fact]
        public async Task RodarDuasVezes_NaoDuplicaOsLembretes()
        {
            AdicionarVacina("2026-11-20");
            AdicionarEvento(Agora.AddHours(5));
            var servicoReal = new LembreteService(
                _context,
                new NotificacaoService(_context, new Mock<IMailService>().Object));

            var primeira = await servicoReal.GerarLembretesAsync(Agora);
            var segunda = await servicoReal.GerarLembretesAsync(Agora.AddHours(1));

            Assert.Equal(2, primeira);
            Assert.Equal(0, segunda);
        }
    }
}
