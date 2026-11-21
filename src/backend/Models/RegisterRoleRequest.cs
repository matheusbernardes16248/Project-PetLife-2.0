using System.Text.Json.Serialization;

namespace PetLife.Api.Models
{
    public class RegisterRoleRequest
    {
        [JsonPropertyName("role")]
        public string Role { get; set; } = string.Empty;

        [JsonPropertyName("crmv")]
        public string? Crmv { get; set; }
    }
}
