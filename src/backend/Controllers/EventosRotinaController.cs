using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using PetLife.Api.Models;

namespace PetLife.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EventosRotinaController(IConfiguration configuration) : ControllerBase
    {
        [HttpPost]
        public async Task<IActionResult> CriarEvento([FromBody] EventoRotina evento)
        {
            try
            {
                var client = new MongoClient(configuration["MongoDB:ConnectionString"]);
                var database = client.GetDatabase(configuration["MongoDB:DatabaseName"]);
                var colecao = database.GetCollection<EventoRotina>("EventosRotina");

                var novoEvento = new EventoRotina
                {
                    UserId = evento.UserId,
                    PetId = evento.PetId,
                    Tipo = evento.Tipo,
                    DataHora = evento.DataHora.ToUniversalTime(),
                    Recorrente = evento.Recorrente,
                    IntervaloDias = evento.IntervaloDias,
                    Observacoes = evento.Observacoes,
                    Status = evento.Status
                };

                await colecao.InsertOneAsync(novoEvento);

                var colecaoNotificacoes = database.GetCollection<Notificacao>("Notificacoes");

                var notificacao = new Notificacao
                {
                    UserId = novoEvento.UserId ?? "",
                    Titulo = "Novo agendamento: " + novoEvento.Tipo,
                    Mensagem = novoEvento.Tipo + " agendado para " + novoEvento.DataHora.ToString("dd/MM/yyyy HH:mm"),
                    Tipo = novoEvento.Tipo,
                    Canal = "push",
                    ReferenciaId = novoEvento.Id
                };

                await colecaoNotificacoes.InsertOneAsync(notificacao);

                return Ok(novoEvento);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao salvar evento no MongoDB: {ex.Message}" });
            }
        }
    }
}