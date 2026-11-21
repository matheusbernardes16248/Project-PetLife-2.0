using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using PetLife.Api.Controllers;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Xunit;

namespace PetLife.Api.Tests
{
    public class NotificacoesControllerTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly NotificacaoService _service;

        public NotificacoesControllerTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _service = new NotificacaoService(_context, new Mock<IMailService>().Object);

            _context.Notificacoes.AddRange(
                new Notificacao { Id = "notif-ana", UserId = "ana", Titulo = "Aviso", Mensagem = "Da Ana", Canal = "push" },
                new Notificacao { Id = "notif-bia", UserId = "bia", Titulo = "Aviso", Mensagem = "Da Bia", Canal = "push" }
            );
            _context.SaveChanges();
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
            GC.SuppressFinalize(this);
        }

        // Cria o controller como se a requisição viesse do usuário informado (ou sem login).
        private NotificacoesController ControllerDo(string? userId)
        {
            var identidade = userId == null
                ? new ClaimsIdentity()
                : new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier, userId) }, "teste");

            return new NotificacoesController(_service)
            {
                ControllerContext = new ControllerContext
                {
                    HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(identidade) }
                }
            };
        }

        [Fact]
        public async Task Listar_NotificacoesDeOutroUsuario_Proibe()
        {
            var resposta = await ControllerDo("ana").Listar("bia");

            Assert.IsType<ForbidResult>(resposta);
        }

        [Fact]
        public async Task Listar_SemInformarUsuario_TrazSoAsDoUsuarioLogado()
        {
            var resposta = Assert.IsType<OkObjectResult>(await ControllerDo("ana").Listar(null));

            var lista = Assert.IsAssignableFrom<IEnumerable<Notificacao>>(resposta.Value);
            Assert.Equal("notif-ana", Assert.Single(lista).Id);
        }

        [Fact]
        public async Task MarcarComoLida_DonoDaNotificacao_Marca()
        {
            var resposta = await ControllerDo("ana").MarcarComoLida("notif-ana");

            Assert.IsType<OkObjectResult>(resposta);
            Assert.True((await _context.Notificacoes.FirstAsync(n => n.Id == "notif-ana")).Lida);
        }

        [Fact]
        public async Task MarcarComoLida_NotificacaoDeOutroUsuario_Proibe()
        {
            var resposta = await ControllerDo("ana").MarcarComoLida("notif-bia");

            Assert.IsType<ForbidResult>(resposta);
            Assert.False((await _context.Notificacoes.FirstAsync(n => n.Id == "notif-bia")).Lida);
        }

        [Fact]
        public async Task MarcarComoLida_Inexistente_NaoEncontrada()
        {
            var resposta = await ControllerDo("ana").MarcarComoLida("nao-existe");

            Assert.IsType<NotFoundObjectResult>(resposta);
        }

        [Fact]
        public async Task MarcarComoLida_SemLogin_NaoAutorizado()
        {
            var resposta = await ControllerDo(null).MarcarComoLida("notif-ana");

            Assert.IsType<UnauthorizedObjectResult>(resposta);
        }

        [Fact]
        public async Task Apagar_DonoDaNotificacao_Apaga()
        {
            var resposta = await ControllerDo("ana").Apagar("notif-ana");

            Assert.IsType<NoContentResult>(resposta);
            Assert.False(await _context.Notificacoes.AnyAsync(n => n.Id == "notif-ana"));
        }

        [Fact]
        public async Task Apagar_NotificacaoDeOutroUsuario_ProibeENaoApaga()
        {
            var resposta = await ControllerDo("ana").Apagar("notif-bia");

            Assert.IsType<ForbidResult>(resposta);
            Assert.True(await _context.Notificacoes.AnyAsync(n => n.Id == "notif-bia"));
        }

        [Fact]
        public async Task Apagar_Inexistente_NaoEncontrada()
        {
            var resposta = await ControllerDo("ana").Apagar("nao-existe");

            Assert.IsType<NotFoundObjectResult>(resposta);
        }
    }
}
