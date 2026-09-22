using Microsoft.AspNetCore.Mvc;
using PetLife.Api.Models;
using PetLife.Api.Services;

namespace PetLife.Api.Controllers
{
    // RF-05: Histórico Clínico (Eventos Médicos)
    [ApiController]
    [Route("api/[controller]")]
    [Route("[controller]")]
    public class MedicalEventsController(IMedicalEventService medicalEventService) : ControllerBase
    {
        private readonly IMedicalEventService _medicalEventService = medicalEventService;

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery(Name = "pet_id")] string? petIdSnake,
            [FromQuery(Name = "petId")] string? petIdCamel)
        {
            try
            {
                var petId = !string.IsNullOrWhiteSpace(petIdSnake) ? petIdSnake : petIdCamel;
                var events = await _medicalEventService.GetAllAsync(petId);
                return Ok(events);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao listar eventos clínicos: {ex.Message}" });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            try
            {
                var medicalEvent = await _medicalEventService.GetByIdAsync(id);
                if (medicalEvent == null)
                {
                    return NotFound(new { Message = "Evento clínico não encontrado." });
                }

                return Ok(medicalEvent);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao buscar evento clínico: {ex.Message}" });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateMedicalEventDto model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var created = await _medicalEventService.CreateAsync(model);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao registrar evento clínico: {ex.Message}" });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdateMedicalEventDto model)
        {
            try
            {
                var updated = await _medicalEventService.UpdateAsync(id, model);
                if (updated == null)
                {
                    return NotFound(new { Message = "Evento clínico não encontrado." });
                }

                return Ok(updated);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { Message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao atualizar evento clínico: {ex.Message}" });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(
            string id,
            [FromQuery(Name = "solicitante_id")] string? solicitanteIdSnake,
            [FromQuery(Name = "solicitanteId")] string? solicitanteIdCamel)
        {
            try
            {
                var solicitanteId = !string.IsNullOrWhiteSpace(solicitanteIdSnake) ? solicitanteIdSnake : solicitanteIdCamel;
                var deleted = await _medicalEventService.DeleteAsync(id, solicitanteId);
                if (!deleted)
                {
                    return NotFound(new { Message = "Evento clínico não encontrado." });
                }

                return NoContent();
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao excluir evento clínico: {ex.Message}" });
            }
        }
    }
}
