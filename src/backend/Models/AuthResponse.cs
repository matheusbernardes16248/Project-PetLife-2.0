using System.Text.Json.Serialization;

namespace PetLife.Api.Models
{
    public class UserDto
    {
        [JsonPropertyName("id")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("name")]
        public string Name { get; set; } = string.Empty;

        [JsonPropertyName("email")]
        public string Email { get; set; } = string.Empty;

        [JsonPropertyName("role")]
        public string Role { get; set; } = string.Empty;

        [JsonPropertyName("crmv")]
        public string? Crmv { get; set; }

        [JsonPropertyName("telefone")]
        public string? Telefone { get; set; }

        [JsonPropertyName("cpf")]
        public string? Cpf { get; set; }

        [JsonPropertyName("endereço")]
        public string? Endereço { get; set; }
        [JsonPropertyName("imagem")]
        public string? Image { get; set; }
        [JsonPropertyName("crmv_documento")]
        public string? CrmvDocument { get; set; }
        [JsonPropertyName("hasSelectedRole")]
        public Boolean HasSelectedRole { get; set; }
    }

    public class AuthResponseDto
    {
        [JsonPropertyName("token")]
        public string Token { get; set; } = string.Empty;

        [JsonPropertyName("expires_at")]
        public DateTime ExpiresAt { get; set; }

        [JsonPropertyName("user")]
        public UserDto User { get; set; } = null!;
    }
}
