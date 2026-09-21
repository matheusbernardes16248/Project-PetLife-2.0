using Microsoft.AspNetCore.Mvc;
using PetLife.Api.Models;
using PetLife.Api.Services;

namespace PetLife.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TreatmentsController(ITreatmentService service) : ControllerBase {
        [HttpGet("pet/{petId}")]
        public async Task<IActionResult> GetByPet(string petId) => Ok(await service.GetByPetAsync(petId));

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Treatment model) => Ok(await service.CreateAsync(model));
    }
}