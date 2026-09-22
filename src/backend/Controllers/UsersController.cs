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
    public class UsersController(
        UserManager<User> userManager,
        ITokenService tokenService) : ControllerBase
    {
        private readonly UserManager<User> _userManager = userManager;
        private readonly ITokenService _tokenService = tokenService;

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] Register model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var roleNormalized = (model.Role ?? string.Empty).Trim().ToLowerInvariant() switch
            {
                "veterinario" or "veterinário" or "vet" => "Veterinário",
                "tutor" or "" => "Tutor",
                _ => null
            };

            if (roleNormalized == null)
            {
                return BadRequest(new { Message = "Perfil inválido. Escolha 'Tutor' ou 'Veterinário'." });
            }

            var user = new User
            {
                UserName = model.Email.Trim(),
                Email = model.Email.Trim(),
                Name = model.Name.Trim(),
                Crmv = roleNormalized == "Veterinário" ? model.Crmv?.Trim() : null,
                Telefone = model.Telefone?.Trim()
            };

            var result = await _userManager.CreateAsync(user, model.Password);

            if (result.Succeeded)
            {
                await _userManager.AddToRoleAsync(user, roleNormalized);

                return CreatedAtAction(nameof(GetUserProfile), new
                {
                    Message = "Usuário registrado com sucesso!",
                    user = new UserDto
                    {
                        Id = user.Id,
                        Name = user.Name,
                        Email = user.Email!,
                        Role = roleNormalized,
                        Crmv = user.Crmv,
                        Telefone = user.Telefone
                    }
                });
            }

            foreach (var error in result.Errors)
            {
                ModelState.AddModelError(string.Empty, error.Description);
            }

            return BadRequest(ModelState);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] Login request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var user = await _userManager.FindByEmailAsync(request.Email.Trim());
                if (user == null)
                {
                    return BadRequest(new { Message = "E-mail ou senha incorretos." });
                }

                var isPasswordValid = await _userManager.CheckPasswordAsync(user, request.Password);
                if (!isPasswordValid)
                {
                    return BadRequest(new { Message = "E-mail ou senha incorretos." });
                }

                var roles = await _userManager.GetRolesAsync(user);
                var role = roles.FirstOrDefault() ?? "Tutor";

                var token = _tokenService.GenerateToken(user, role);
                var expiresAt = _tokenService.GetExpirationDate();

                return Ok(new AuthResponseDto
                {
                    Token = token,
                    ExpiresAt = expiresAt,
                    User = new UserDto
                    {
                        Id = user.Id,
                        Name = user.Name,
                        Email = user.Email ?? request.Email,
                        Role = role,
                        Crmv = user.Crmv,
                        Telefone = user.Telefone
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao autenticar: {ex.Message}" });
            }
        }

        [HttpPost("changepassword")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePassword model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            try
            {
                var user = await _userManager.GetUserAsync(User);
                if (user == null)
                {
                    return NotFound(new { Message = "Usuário não encontrado." });
                }
                var result = await _userManager.ChangePasswordAsync(user, model.CurrentPassword, model.NewPassword);
                if (result.Succeeded)
                {
                    var roles = await _userManager.GetRolesAsync(user);
                    var role = roles.FirstOrDefault() ?? "Tutor";

                    var token = _tokenService.GenerateToken(user, role);
                    var expiresAt = _tokenService.GetExpirationDate();

                    return Ok(new {Message = "Senha alterada com sucesso."});
                } else
                {
                    return StatusCode(401, new { Message = "Senha atual incorreta." });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao autenticar: {ex.Message}" });
            }
        }

        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> GetUserProfile()
        {
            try
            {
                var userId = _userManager.GetUserId(User);
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized(new { Message = "Usuário não identificado." });
                }

                var user = await _userManager.FindByIdAsync(userId);
                if (user == null)
                {
                    return NotFound(new { Message = "Usuário não encontrado." });
                }

                var roles = await _userManager.GetRolesAsync(user);
                var role = roles.FirstOrDefault() ?? "Tutor";

                return Ok(new UserDto
                {
                    Id = user.Id,
                    Name = user.Name,
                    Email = user.Email ?? string.Empty,
                    Role = role,
                    Crmv = user.Crmv,
                    Telefone = user.Telefone
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = $"Erro ao obter perfil: {ex.Message}" });
            }
        }
    }
}
