using Microsoft.AspNetCore.Mvc;
using PetLife.Api.Models;
using PetLife.Api.Services;

namespace PetLife.Api.Controllers
{
    [ApiController]
    [Route("api/pet-diary")]
    [Route("api/pet-diaries")]
    [Route("api/diary")]
    [Route("api/diario-pet")]
    [Route("api/[controller]")]
    [Route("pet-diary")]
    [Route("pet-diaries")]
    [Route("diario-pet")]
    public class PetDiaryController(IPetDiaryService diaryService) : ControllerBase
    {
        private readonly IPetDiaryService _diaryService = diaryService;

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery(Name = "pet_id")] string? petIdSnake,
            [FromQuery(Name = "petId")] string? petIdCamel)
        {
            try
            {
                var petId = !string.IsNullOrWhiteSpace(petIdSnake) ? petIdSnake : petIdCamel;
                var entries = await _diaryService.GetAllAsync(petId);
                return Ok(entries);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao listar diário do pet: {ex.Message}" });
            }
        }

        [HttpGet("pet/{petId}")]
        [HttpGet("~/api/pets/{petId}/diary")]
        [HttpGet("~/pets/{petId}/diary")]
        public async Task<IActionResult> GetByPet(string petId)
        {
            try
            {
                var entries = await _diaryService.GetAllAsync(petId);
                return Ok(entries);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao listar diário do pet: {ex.Message}" });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            try
            {
                var entry = await _diaryService.GetByIdAsync(id);
                if (entry == null)
                {
                    return NotFound(new { Message = "Registro do diário não encontrado." });
                }

                return Ok(entry);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao buscar registro do diário: {ex.Message}" });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreatePetDiaryDto model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var created = await _diaryService.CreateAsync(model);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao cadastrar registro no diário: {ex.Message}" });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdatePetDiaryDto model)
        {
            try
            {
                var updated = await _diaryService.UpdateAsync(id, model);
                if (updated == null)
                {
                    return NotFound(new { Message = "Registro do diário não encontrado." });
                }

                return Ok(updated);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao atualizar registro no diário: {ex.Message}" });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            try
            {
                var deleted = await _diaryService.DeleteAsync(id);
                if (!deleted)
                {
                    return NotFound(new { Message = "Registro do diário não encontrado." });
                }

                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao excluir registro do diário: {ex.Message}" });
            }
        }
    }
}
