using Microsoft.AspNetCore.Identity;

namespace PetLife.Api.Models
{
    public class User: IdentityUser
    {
        public required string Name;
    }
}
