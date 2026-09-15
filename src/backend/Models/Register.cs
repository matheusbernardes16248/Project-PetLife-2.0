using System.ComponentModel.DataAnnotations;

namespace PetLife.Api.Models
{
 
    public class Register
    {
        [Required(ErrorMessage = "O Email é obrigatório.")]
        public string Email { get; set; }

        [Required(ErrorMessage = "Obrigatório informar o nome!")]
        [StringLength(50)]
        public string Name { get; set; }

        [Required(ErrorMessage = "A Senha é obrigatória.")]
        [StringLength(100, ErrorMessage = "A Senha deve conter entre {2} e {1} caracteres", MinimumLength = 6)]
        [DataType(DataType.Password)]
        public string Password { get; set; }

        [DataType(DataType.Password)]
        [Compare("Password", ErrorMessage = "A Senha e a confirmação de senha não combinam.")]
        public string ConfirmPassword { get; set; }
        public string Role { get; set; } = "Tutor";
    }
}
