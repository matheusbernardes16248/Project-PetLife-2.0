using System.ComponentModel.DataAnnotations;

namespace PetLife.Api.Models
{
    public class Login
    {
        [Required(ErrorMessage = "O Email é obrigatório.")]
        public string Email { get; set; }
        [Required(ErrorMessage = "A Senha é obrigatória.")]
        [DataType(DataType.Password)]
        public string Password { get; set; }
    }
}
