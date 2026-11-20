using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using PetLife.Api.Models;
using PetLife.Api.Services;

namespace PetLife.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Route("[controller]")]
    [Authorize]
    public class PetsController(
        IPetService petService,
        UserManager<User> userManager,
        ICloudinaryService cloudinaryService,
        ILogger<PetsController> logger) : ControllerBase
    {
        private readonly IPetService _petService = petService;
        private readonly UserManager<User> _userManager = userManager;
        private readonly ICloudinaryService _cloudinaryService = cloudinaryService;
        private readonly ILogger<PetsController> _logger = logger;

        [HttpGet]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> GetAll(
            [FromQuery(Name = "tutor_id")] string? tutorIdSnake,
            [FromQuery(Name = "tutorId")] string? tutorIdCamel)
        {
            var userId = ObterUserIdLogado();
            if (string.IsNullOrEmpty(userId))
            {
                _logger.LogWarning("GET /api/pets GetAll -> 401");
                return Unauthorized(new { Message = "Usuário não identificado no token." });
            }

            try
            {
                var requestedTutorId = !string.IsNullOrWhiteSpace(tutorIdSnake) ? tutorIdSnake : tutorIdCamel;
                if (!string.IsNullOrWhiteSpace(requestedTutorId)
                    && !string.Equals(requestedTutorId, userId, StringComparison.Ordinal))
                {
                    _logger.LogWarning(
                        "GET /api/pets GetAll -> 403 userId={UserId} requestedTutorId={RequestedTutorId}",
                        userId,
                        requestedTutorId);
                    return StatusCode(403, new { Message = "Não é permitido listar pets de outro tutor." });
                }

                var pets = (await _petService.GetAllAsync(userId)).ToList();
                _logger.LogInformation(
                    "GET /api/pets GetAll userId={UserId} count={Count} petIds=[{PetIds}]",
                    userId,
                    pets.Count,
                    string.Join(",", pets.Select(p => p.Id)));
                return Ok(pets);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "GET /api/pets GetAll -> 500 userId={UserId}", userId);
                return StatusCode(500, new { Message = $"Erro ao listar pets: {ex.Message}" });
            }
        }

        [HttpGet("shared")]
        [Authorize(Roles = "Veterinário")]
        public async Task<IActionResult> GetShared()
        {
            var userId = ObterUserIdLogado();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { Message = "Usuário não identificado no token." });
            }

            try
            {
                var pets = await _petService.GetSharedAsync(userId);
                var tutorIds = pets
                    .Select(p => p.TutorId)
                    .Where(id => !string.IsNullOrWhiteSpace(id))
                    .Distinct()
                    .ToList();

                var tutorNames = new Dictionary<string, string>(StringComparer.Ordinal);
                foreach (var tutorId in tutorIds)
                {
                    var tutor = await _userManager.FindByIdAsync(tutorId);
                    tutorNames[tutorId] = tutor?.Name ?? string.Empty;
                }

                var sharedPets = pets.Select(p => new SharedPetDto
                {
                    Id = p.Id,
                    Nome = p.Nome,
                    Especie = p.Especie,
                    Raca = p.Raca,
                    PesoKg = p.PesoKg,
                    DataNascimento = p.DataNascimento,
                    Microchip = p.Microchip,
                    FotoUrl = p.FotoUrl,
                    TutorId = p.TutorId,
                    CriadoAt = p.CriadoAt,
                    TutorNome = tutorNames.TryGetValue(p.TutorId, out var nome) ? nome : string.Empty
                });

                return Ok(sharedPets);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao listar pets: {ex.Message}" });
            }
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "Tutor,Veterinário")]
        public async Task<IActionResult> GetById(string id)
        {
            var userId = ObterUserIdLogado();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { Message = "Usuário não identificado no token." });
            }

            try
            {
                var pet = await _petService.GetByIdAsync(id);
                if (pet == null)
                {
                    return NotFound(new { Message = "Pet não encontrado." });
                }

                var acesso = await PodeVisualizarPetAsync(pet, userId);
                if (!acesso)
                {
                    return StatusCode(403, new { Message = "Você não tem permissão para visualizar este pet." });
                }

                return Ok(pet);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao buscar pet: {ex.Message}" });
            }
        }

        [HttpPost]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> Create([FromBody] CreatePetDto model)
        {
            var tutorId = ObterUserIdLogado();
            if (string.IsNullOrEmpty(tutorId))
            {
                _logger.LogWarning(
                    "POST /api/pets Create tutorId vazio nome={Nome} especie={Especie} {Principal}",
                    model.Nome,
                    model.Especie,
                    JwtAuth.DescribePrincipal(User));
            }
            else
            {
                _logger.LogInformation(
                    "POST /api/pets Create tutorId={TutorId} nome={Nome} especie={Especie} temRaca={TemRaca} temPesoKg={TemPesoKg} temDataNascimento={TemDataNascimento} {Principal}",
                    tutorId,
                    model.Nome,
                    model.Especie,
                    !string.IsNullOrWhiteSpace(model.Raca),
                    model.PesoKg.HasValue,
                    !string.IsNullOrWhiteSpace(model.DataNascimento),
                    JwtAuth.DescribePrincipal(User));
            }

            if (!ModelState.IsValid)
            {
                _logger.LogWarning("POST /api/pets Create -> 400 ModelState inválido");
                return BadRequest(ModelState);
            }

            if (string.IsNullOrEmpty(tutorId))
            {
                _logger.LogWarning("POST /api/pets Create -> 401");
                return Unauthorized(new { Message = "Usuário não identificado no token." });
            }

            try
            {
                var createdPet = await _petService.CreateAsync(model, tutorId);
                _logger.LogInformation(
                    "POST /api/pets Create -> 201 petId={PetId} tutorId={TutorId} nome={Nome}",
                    createdPet.Id,
                    tutorId,
                    createdPet.Nome);
                return CreatedAtAction(nameof(GetById), new { id = createdPet.Id }, createdPet);
            }
            catch (ArgumentException ex)
            {
                _logger.LogWarning(ex, "POST /api/pets Create -> 400");
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "POST /api/pets Create -> 500");
                return StatusCode(500, new { Message = $"Erro ao cadastrar pet: {ex.Message}" });
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdatePetDto model)
        {
            var userId = ObterUserIdLogado();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { Message = "Usuário não identificado no token." });
            }

            try
            {
                var acesso = await GarantirPetDoTutorAsync(id, userId);
                if (acesso != null)
                {
                    return acesso;
                }

                model.TutorId = null;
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
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> Delete(string id)
        {
            var userId = ObterUserIdLogado();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { Message = "Usuário não identificado no token." });
            }

            try
            {
                var acesso = await GarantirPetDoTutorAsync(id, userId);
                if (acesso != null)
                {
                    return acesso;
                }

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

        [HttpPost("{id}/photo")]
        [HttpPost("{id}/foto")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> UploadPhoto(string id, IFormFile file)
        {
            _logger.LogInformation(
                "POST /api/pets/{PetId}/photo UploadPhoto length={Length} contentType={ContentType}",
                id,
                file?.Length ?? 0,
                file?.ContentType ?? "(null)");

            if (file == null || file.Length == 0)
            {
                _logger.LogWarning("POST /api/pets/{PetId}/photo UploadPhoto -> 400 arquivo vazio", id);
                return BadRequest(new { Message = "Nenhum arquivo de imagem foi enviado." });
            }

            var userId = ObterUserIdLogado();
            if (string.IsNullOrEmpty(userId))
            {
                _logger.LogWarning("POST /api/pets/{PetId}/photo UploadPhoto -> 401", id);
                return Unauthorized(new { Message = "Usuário não identificado no token." });
            }

            try
            {
                var acesso = await GarantirPetDoTutorAsync(id, userId);
                if (acesso != null)
                {
                    var status = (acesso as ObjectResult)?.StatusCode ?? 0;
                    _logger.LogWarning(
                        "POST /api/pets/{PetId}/photo UploadPhoto -> {Status}",
                        id,
                        status);
                    return acesso;
                }

                var updatedPet = await _petService.UploadPhotoAsync(id, file);
                if (updatedPet == null)
                {
                    _logger.LogWarning("POST /api/pets/{PetId}/photo UploadPhoto -> 404", id);
                    return NotFound(new { Message = "Pet não encontrado." });
                }

                _logger.LogInformation(
                    "POST /api/pets/{PetId}/photo UploadPhoto -> 200 temFotoUrl={TemFotoUrl}",
                    updatedPet.Id,
                    !string.IsNullOrWhiteSpace(updatedPet.FotoUrl));
                return Ok(updatedPet);
            }
            catch (ArgumentException ex)
            {
                _logger.LogWarning(ex, "POST /api/pets/{PetId}/photo UploadPhoto -> 400", id);
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "POST /api/pets/{PetId}/photo UploadPhoto -> 500", id);
                return StatusCode(500, new { Message = $"Erro ao fazer upload da foto do pet: {ex.Message}" });
            }
        }

        [HttpPost("upload-photo")]
        [HttpPost("upload-foto")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> UploadStandalonePhoto(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { Message = "Nenhum arquivo de imagem foi enviado." });
            }

            try
            {
                var result = await _cloudinaryService.UploadImageAsync(file, "petlife/pets");
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao fazer upload da imagem: {ex.Message}" });
            }
        }

        private string? ObterUserIdLogado()
        {
            return JwtAuth.GetUserId(User)
                ?? _userManager.GetUserId(User);
        }

        private async Task<IActionResult?> GarantirPetDoTutorAsync(string petId, string userId)
        {
            var pet = await _petService.GetByIdAsync(petId);
            if (pet == null)
            {
                return NotFound(new { Message = "Pet não encontrado." });
            }

            if (!string.Equals(pet.TutorId, userId, StringComparison.Ordinal))
            {
                return StatusCode(403, new { Message = "Este pet não pertence ao tutor autenticado." });
            }

            return null;
        }

        private async Task<bool> PodeVisualizarPetAsync(Pet pet, string userId)
        {
            if (User.IsInRole("Tutor"))
            {
                return string.Equals(pet.TutorId, userId, StringComparison.Ordinal);
            }

            if (User.IsInRole("Veterinário"))
            {
                var sharedPets = await _petService.GetSharedAsync(userId);
                return sharedPets.Any(p => p.Id == pet.Id);
            }

            return false;
        }
    }
}
