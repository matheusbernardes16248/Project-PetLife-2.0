using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
   
    public class SharesController(ApplicationDbContext context, UserManager<User> userManager) : ControllerBase
    {
        private readonly ApplicationDbContext _context = context;
        private readonly UserManager<User> _userManager = userManager;
        [HttpGet("getprofiles")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> GetProfiles()
        {
            var userId = _userManager.GetUserId(User);
            var vetIds = _context.Shares.Where(s => s.TutorId == userId).Select(s => s.VetId).ToArray();
            var vets = _context.Users.Where(u => vetIds.Contains(u.Id));
            var vetsList = await vets.ToListAsync();
            List<VetProfile> profiles = [];
            foreach (var vet in vetsList)
            {
                var profile = new VetProfile 
                { 
                    Id = vet.Id, 
                    Image = vet.Image, 
                    Name = vet.Name 
                };
                profiles.Add(profile);
            }
            return Ok(profiles);
        }

        [Authorize(Roles = "Tutor")]
        [HttpPost("createshare")]
        public async Task<IActionResult> CreateShare([FromBody] Share model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            var userId = _userManager.GetUserId(User);
            var share = new Share
            {
                PetId = model.PetId,
                VetId = model.VetId,
                TutorId = userId,
            };
            _context.Shares.Add(share);
            await _context.SaveChangesAsync();
            return Ok(share);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Tutor")]
        public async Task<IActionResult> DeleteShare(string id)
        {
            int items = await _context.Shares.Where(s => s.Id == id).ExecuteDeleteAsync();
            if (items == 0)
            {
                return Ok("Nenhum item foi encontrado para deletar.");
            }
            return Ok();
        }
    }
}
