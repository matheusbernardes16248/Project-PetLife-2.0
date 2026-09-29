using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using PetLife.Api.Models;

namespace PetLife.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NotificacoesController(IConfiguration configuration) : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> Listar([FromQuery] string userId)
        {
            try
            {
                var client = new MongoClient(configuration["MongoDB:ConnectionString"]);
                var database = client.GetDatabase(configuration["MongoDB:DatabaseName"]);
                var colecao = database.GetCollection<Notificacao>("Notificacoes");

                var lista = await colecao.Find(n => n.UserId == userId).ToListAsync();

                return Ok(lista);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao buscar notificacoes no MongoDB: {ex.Message}" });
            }
        }

        [HttpPatch("{id}/lida")]
        public async Task<IActionResult> MarcarComoLida(string id)
        {
            try
            {
                var client = new MongoClient(configuration["MongoDB:ConnectionString"]);
                var database = client.GetDatabase(configuration["MongoDB:DatabaseName"]);
                var colecao = database.GetCollection<Notificacao>("Notificacoes");

                var update = Builders<Notificacao>.Update.Set(n => n.Lida, true);
                await colecao.UpdateOneAsync(n => n.Id == id, update);

                return Ok(new { Message = "Notificacao marcada como lida." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao atualizar notificacao no MongoDB: {ex.Message}" });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Apagar(string id)
        {
            try
            {
                var client = new MongoClient(configuration["MongoDB:ConnectionString"]);
                var database = client.GetDatabase(configuration["MongoDB:DatabaseName"]);
                var colecao = database.GetCollection<Notificacao>("Notificacoes");

                await colecao.DeleteOneAsync(n => n.Id == id);

                return Ok(new { Message = "Notificacao apagada." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao apagar notificacao no MongoDB: {ex.Message}" });
            }
        }
    }
}