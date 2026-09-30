using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using MongoDB.Driver;
using PetLife.Api.Models;
using PetLife.Api.Services;

namespace PetLife.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EventosRotinaController(IConfiguration configuration, IMailService mailService) : ControllerBase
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

                var CorpoDaMensagem = novoEvento.Tipo + " agendado para " + novoEvento.DataHora.ToString("dd/MM/yyyy HH:mm");

                var notificacao = new Notificacao
                {
                    UserId = novoEvento.UserId ?? "",
                    Titulo = "Novo agendamento: " + novoEvento.Tipo,
                    Mensagem = novoEvento.Tipo + " agendado para " + novoEvento.DataHora.ToString("dd/MM/yyyy HH:mm"),
                    Tipo = novoEvento.Tipo,
                    Canal = "push",
                    ReferenciaId = novoEvento.Id
                };

                await mailService.SendEmailAsync("larapslv11@gmail.com", "Novo agendamento " + novoEvento.Tipo, CorpoDaMensagem, false);

                await colecaoNotificacoes.InsertOneAsync(notificacao);

                return Ok(novoEvento);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao salvar evento no MongoDB: {ex.Message}" });
            }
        }

        [HttpGet]
        public async Task<IActionResult> Listar([FromQuery] string? userId, [FromQuery] string? petId)
        {
            try
            {
                var client = new MongoClient(configuration["MongoDB:ConnectionString"]);
                var database = client.GetDatabase(configuration["MongoDB:DatabaseName"]);
                var colecao = database.GetCollection<EventoRotina>("EventosRotina");

                var filtro = Builders<EventoRotina>.Filter.Empty;

                if (!string.IsNullOrEmpty(userId))
                    filtro &= Builders<EventoRotina>.Filter.Eq(e => e.UserId, userId);

                if (!string.IsNullOrEmpty(petId))
                    filtro &= Builders<EventoRotina>.Filter.Eq(e => e.PetId, petId);

                var lista = await colecao.Find(filtro).SortByDescending(e => e.DataHora).ToListAsync();

                return Ok(lista);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao buscar eventos no MongoDB: {ex.Message}" });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> ObterPorId(string id)
        {
            try
            {
                if (!ObjectId.TryParse(id, out _))
                    return BadRequest(new { Message = "Id invalido." });

                var client = new MongoClient(configuration["MongoDB:ConnectionString"]);
                var database = client.GetDatabase(configuration["MongoDB:DatabaseName"]);
                var colecao = database.GetCollection<EventoRotina>("EventosRotina");

                var evento = await colecao.Find(e => e.Id == id).FirstOrDefaultAsync();

                if (evento == null)
                    return NotFound(new { Message = "Evento nao encontrado." });

                return Ok(evento);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao buscar evento no MongoDB: {ex.Message}" });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(string id, [FromBody] EventoRotina evento)
        {
            try
            {
                if (!ObjectId.TryParse(id, out _))
                    return BadRequest(new { Message = "Id invalido." });

                var client = new MongoClient(configuration["MongoDB:ConnectionString"]);
                var database = client.GetDatabase(configuration["MongoDB:DatabaseName"]);
                var colecao = database.GetCollection<EventoRotina>("EventosRotina");

                var update = Builders<EventoRotina>.Update
                    .Set(e => e.PetId, evento.PetId)
                    .Set(e => e.Tipo, evento.Tipo)
                    .Set(e => e.DataHora, evento.DataHora.ToUniversalTime())
                    .Set(e => e.Recorrente, evento.Recorrente)
                    .Set(e => e.IntervaloDias, evento.IntervaloDias)
                    .Set(e => e.Observacoes, evento.Observacoes)
                    .Set(e => e.Status, evento.Status);

                var resultado = await colecao.UpdateOneAsync(e => e.Id == id, update);

                if (resultado.MatchedCount == 0)
                    return NotFound(new { Message = "Evento nao encontrado." });

                return Ok(new { Message = "Evento atualizado." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao atualizar evento no MongoDB: {ex.Message}" });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Apagar(string id)
        {
            try
            {
                if (!ObjectId.TryParse(id, out _))
                    return BadRequest(new { Message = "Id invalido." });

                var client = new MongoClient(configuration["MongoDB:ConnectionString"]);
                var database = client.GetDatabase(configuration["MongoDB:DatabaseName"]);
                var colecao = database.GetCollection<EventoRotina>("EventosRotina");

                var resultado = await colecao.DeleteOneAsync(e => e.Id == id);

                if (resultado.DeletedCount == 0)
                    return NotFound(new { Message = "Evento nao encontrado." });

                return Ok(new { Message = "Evento apagado." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao apagar evento no MongoDB: {ex.Message}" });
            }
        }
    }
}