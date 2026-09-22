using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PetLife.Api.Models
{
    // RF-05: Histórico Clínico (referência: tabela SQL "eventos_medicos", HU-06/HU-15, TUT-06/VET-06)
    // Tipos: consulta, cirurgia, internacao, diagnostico, outro.
    public class MedicalEvent
    {
        [JsonPropertyName("id")]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        [Required]
        [JsonPropertyName("pet_id")]
        public string PetId { get; set; } = string.Empty;

        [Required]
        [JsonPropertyName("usuario_id")]
        public string UsuarioId { get; set; } = string.Empty;

        // Perfil do autor do evento (Tutor | Veterinário). Usado para a regra de autoria.
        [JsonPropertyName("perfil_autor")]
        public string? PerfilAutor { get; set; }

        [JsonPropertyName("veterinario_id")]
        public string? VeterinarioId { get; set; }

        [Required]
        [JsonPropertyName("tipo_evento")]
        public string TipoEvento { get; set; } = string.Empty;

        [Required]
        [JsonPropertyName("data_evento")]
        public string DataEvento { get; set; } = string.Empty;

        [JsonPropertyName("descricao")]
        public string? Descricao { get; set; }

        [JsonPropertyName("criado_at")]
        public DateTime CriadoAt { get; set; } = DateTime.UtcNow;
    }

    public class CreateMedicalEventDto
    {
        [Required(ErrorMessage = "O pet_id é obrigatório.")]
        [JsonPropertyName("pet_id")]
        public string PetId { get; set; } = string.Empty;

        [Required(ErrorMessage = "O usuario_id é obrigatório.")]
        [JsonPropertyName("usuario_id")]
        public string UsuarioId { get; set; } = string.Empty;

        [JsonPropertyName("perfil_autor")]
        public string? PerfilAutor { get; set; }

        [JsonPropertyName("veterinario_id")]
        public string? VeterinarioId { get; set; }

        [Required(ErrorMessage = "O tipo do evento é obrigatório.")]
        [JsonPropertyName("tipo_evento")]
        public string TipoEvento { get; set; } = string.Empty;

        [Required(ErrorMessage = "A data do evento é obrigatória.")]
        [JsonPropertyName("data_evento")]
        public string DataEvento { get; set; } = string.Empty;

        [JsonPropertyName("descricao")]
        public string? Descricao { get; set; }
    }

    public class UpdateMedicalEventDto
    {
        // Regra de autoria: cada usuário só edita/exclui eventos de sua autoria.
        [JsonPropertyName("solicitante_id")]
        public string? SolicitanteId { get; set; }

        [JsonPropertyName("veterinario_id")]
        public string? VeterinarioId { get; set; }

        [JsonPropertyName("tipo_evento")]
        public string? TipoEvento { get; set; }

        [JsonPropertyName("data_evento")]
        public string? DataEvento { get; set; }

        [JsonPropertyName("descricao")]
        public string? Descricao { get; set; }
    }
}
