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
                    PetId = evento.PetId,
                    Tipo = evento.Tipo,
                    DataHora = evento.DataHora.ToUniversalTime(),
                    Recorrente = evento.Recorrente,
                    IntervaloDias = evento.IntervaloDias,
                    Observacoes = evento.Observacoes,
                    Status = evento.Status
                };
                await colecao.InsertOneAsync(novoEvento);

                return Ok(novoEvento);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao salvar evento no MongoDB: {ex.Message}" });
            }
        }
    }
}