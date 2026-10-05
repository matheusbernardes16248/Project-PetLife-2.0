using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
   
    public class SharesController(ApplicationDbContext context) : ControllerBase
    {
        private readonly ApplicationDbContext _context = context;
        //[HttpGet]
        //public IEnumerable<string> Get()
        //{
        //    return new string[] { "value1", "value2" };
        //}

        //[HttpGet("{id}")]
        //public string Get(int id)
        //{
        //    return "value";
        //}
        [Authorize(Roles = "Tutor")]
        [HttpPost("createshare")]
        public async Task<IActionResult> CreateShare([FromBody] Share model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            
            var share = new Share
            {
                PetId = model.PetId,
                VetId = model.VetId,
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
