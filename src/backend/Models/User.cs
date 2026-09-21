using Microsoft.AspNetCore.Identity;

namespace PetLife.Api.Models
{
    public class User : IdentityUser
    {
        public required string Name { get; set; }
        public string? Crmv { get; set; }
        public string? Telefone { get; set; }
    }
}
