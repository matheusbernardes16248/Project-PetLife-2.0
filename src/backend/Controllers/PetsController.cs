using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using PetLife.Api.Models;
using PetLife.Api.Services;

namespace PetLife.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Route("[controller]")]
    public class PetsController(IPetService petService, UserManager<User> userManager) : ControllerBase
    {
        private readonly IPetService _petService = petService;
        private readonly UserManager<User> _userManager = userManager;

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery(Name = "tutor_id")] string? tutorIdSnake,
            [FromQuery(Name = "tutorId")] string? tutorIdCamel)
        {
            try
            {
                var tutorId = !string.IsNullOrWhiteSpace(tutorIdSnake) ? tutorIdSnake : tutorIdCamel;

                if (string.IsNullOrWhiteSpace(tutorId) && User.Identity?.IsAuthenticated == true)
                {
                    var currentUserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
                                        ?? _userManager.GetUserId(User);
                    if (!string.IsNullOrEmpty(currentUserId) && User.IsInRole("Tutor"))
                    {
                        tutorId = currentUserId;
                    }
                }

                var pets = await _petService.GetAllAsync(tutorId);
                return Ok(pets);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao listar pets: {ex.Message}" });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            try
            {
                var pet = await _petService.GetByIdAsync(id);
                if (pet == null)
                {
                    return NotFound(new { Message = "Pet não encontrado." });
                }

                return Ok(pet);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao buscar pet: {ex.Message}" });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreatePetDto model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var tutorId = model.TutorId;
                if (string.IsNullOrWhiteSpace(tutorId) && User.Identity?.IsAuthenticated == true)
                {
                    tutorId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
                              ?? _userManager.GetUserId(User);
                }

                if (string.IsNullOrWhiteSpace(tutorId))
                {
                    return BadRequest(new { Message = "O tutor_id é obrigatório." });
                }

                var createdPet = await _petService.CreateAsync(model, tutorId);
                return CreatedAtAction(nameof(GetById), new { id = createdPet.Id }, createdPet);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao cadastrar pet: {ex.Message}" });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdatePetDto model)
        {
            try
            {
                var updatedPet = await _petService.UpdateAsync(id, model);
                if (updatedPet == null)
                {
                    return NotFound(new { Message = "Pet não encontrado." });
                }

                return Ok(updatedPet);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao atualizar pet: {ex.Message}" });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            try
            {
                var deleted = await _petService.DeleteAsync(id);
                if (!deleted)
                {
                    return NotFound(new { Message = "Pet não encontrado." });
                }

                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao excluir pet: {ex.Message}" });
            }
        }
    }
}
