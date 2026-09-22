using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PetLife.Api.Models
{
    // Origem do registro de vacinação (regra de negócio RF-03).
    // TUTOR só pode cadastrar registros históricos (aplicações anteriores à entrada no PetLife).
    // VETERINARIO registra aplicações realizadas dentro do sistema.
    public enum OrigemRegistro
    {
        TUTOR,
        VETERINARIO
    }

    // RF-03: Histórico de Vacinação (referência: tabela SQL "vacinas", HU-03/HU-12, TUT-03/VET-03)
    public class Vaccine
    {
        [JsonPropertyName("id")]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        [Required]
        [JsonPropertyName("pet_id")]
        public string PetId { get; set; } = string.Empty;

        [JsonPropertyName("veterinario_id")]
        public string? VeterinarioId { get; set; }

        [Required]
        [JsonPropertyName("tipo")]
        public string Tipo { get; set; } = string.Empty;

        [Required]
        [JsonPropertyName("data_aplicacao")]
        public string DataAplicacao { get; set; } = string.Empty;

        [JsonPropertyName("data_proxima_dose")]
        public string? DataProximaDose { get; set; }

        [JsonPropertyName("comprovante_url")]
        public string? ComprovanteUrl { get; set; }

        [JsonPropertyName("lote")]
        public string? Lote { get; set; }

        [JsonPropertyName("fabricante")]
        public string? Fabricante { get; set; }

        [JsonPropertyName("origem_registro")]
        public OrigemRegistro OrigemRegistro { get; set; } = OrigemRegistro.VETERINARIO;

        [JsonPropertyName("alerta_reforco")]
        public bool AlertaReforco { get; set; } = true;

        [JsonPropertyName("observacoes")]
        public string? Observacoes { get; set; }

        [JsonPropertyName("criado_at")]
        public DateTime CriadoAt { get; set; } = DateTime.UtcNow;
    }

    public class CreateVaccineDto
    {
        [Required(ErrorMessage = "O pet_id é obrigatório.")]
        [JsonPropertyName("pet_id")]
        public string PetId { get; set; } = string.Empty;

        [JsonPropertyName("veterinario_id")]
        public string? VeterinarioId { get; set; }

        [Required(ErrorMessage = "O tipo da vacina é obrigatório.")]
        [JsonPropertyName("tipo")]
        public string Tipo { get; set; } = string.Empty;

        [Required(ErrorMessage = "A data de aplicação é obrigatória.")]
        [JsonPropertyName("data_aplicacao")]
        public string DataAplicacao { get; set; } = string.Empty;

        // Opcional: quando informado, o serviço calcula automaticamente a próxima dose
        // somando este número de dias à data de aplicação (regra de negócio).
        [JsonPropertyName("intervalo_reforco_dias")]
        public int? IntervaloReforcoDias { get; set; }

        [JsonPropertyName("data_proxima_dose")]
        public string? DataProximaDose { get; set; }

        [JsonPropertyName("comprovante_url")]
        public string? ComprovanteUrl { get; set; }

        [JsonPropertyName("lote")]
        public string? Lote { get; set; }

        [JsonPropertyName("fabricante")]
        public string? Fabricante { get; set; }

        // TUTOR | VETERINARIO. Define quem está registrando e aplica a regra de origem.
        [JsonPropertyName("origem_registro")]
        public OrigemRegistro? OrigemRegistro { get; set; }

        [JsonPropertyName("alerta_reforco")]
        public bool? AlertaReforco { get; set; }

        [JsonPropertyName("observacoes")]
        public string? Observacoes { get; set; }
    }

    public class UpdateVaccineDto
    {
        [JsonPropertyName("veterinario_id")]
        public string? VeterinarioId { get; set; }

        [JsonPropertyName("tipo")]
        public string? Tipo { get; set; }

        [JsonPropertyName("data_aplicacao")]
        public string? DataAplicacao { get; set; }

        [JsonPropertyName("data_proxima_dose")]
        public string? DataProximaDose { get; set; }

        [JsonPropertyName("comprovante_url")]
        public string? ComprovanteUrl { get; set; }

        [JsonPropertyName("lote")]
        public string? Lote { get; set; }

        [JsonPropertyName("fabricante")]
        public string? Fabricante { get; set; }

        [JsonPropertyName("alerta_reforco")]
        public bool? AlertaReforco { get; set; }

        [JsonPropertyName("observacoes")]
        public string? Observacoes { get; set; }
    }
}
