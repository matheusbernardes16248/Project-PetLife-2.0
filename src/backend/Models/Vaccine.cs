using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PetLife.Api.Models
{
    public enum OrigemRegistro
    {
        TUTOR,
        VETERINARIO
    }

    // Uma dose de reforço aplicada depois da dose original. Fica guardada
    // dentro da própria vacina (não vira um novo registro de vacina).
    public class ReforcoVacina
    {
        [JsonPropertyName("data_aplicacao")]
        public string DataAplicacao { get; set; } = string.Empty;

        [JsonPropertyName("lote")]
        public string? Lote { get; set; }

        [JsonPropertyName("aplicado_por")]
        public string? AplicadoPor { get; set; }

        [JsonPropertyName("observacoes")]
        public string? Observacoes { get; set; }

        [JsonPropertyName("registrado_em")]
        public DateTime RegistradoEm { get; set; } = DateTime.UtcNow;
    }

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

        [JsonPropertyName("hora")]
        public string? Hora { get; set; }

        [JsonPropertyName("data_proxima_dose")]
        public string? DataProximaDose { get; set; }

        [JsonPropertyName("comprovante_url")]
        public string? ComprovanteUrl { get; set; }

        [JsonPropertyName("lote")]
        public string? Lote { get; set; }

        [JsonPropertyName("fabricante")]
        public string? Fabricante { get; set; }

        [JsonPropertyName("laboratorio")]
        public string? Laboratorio { get; set; }

        [JsonPropertyName("dose")]
        public string? Dose { get; set; }

        [JsonPropertyName("via_administracao")]
        public string? ViaAdministracao { get; set; }

        [JsonPropertyName("local_aplicacao")]
        public string? LocalAplicacao { get; set; }

        [JsonPropertyName("situacao")]
        public string? Situacao { get; set; }

        [JsonPropertyName("origem_registro")]
        public OrigemRegistro OrigemRegistro { get; set; } = OrigemRegistro.VETERINARIO;

        [JsonPropertyName("alerta_reforco")]
        public bool AlertaReforco { get; set; } = true;

        [JsonPropertyName("observacoes")]
        public string? Observacoes { get; set; }

        // Doses de reforço aplicadas depois da dose original.
        [JsonPropertyName("reforcos")]
        public List<ReforcoVacina> Reforcos { get; set; } = new();

        [JsonPropertyName("criado_at")]
        public DateTime CriadoAt { get; set; } = DateTime.UtcNow;
    }

    // Dados para registrar um reforço numa vacina já existente.
    public class CreateReforcoDto
    {
        [Required(ErrorMessage = "A data de aplicação do reforço é obrigatória.")]
        [JsonPropertyName("data_aplicacao")]
        public string DataAplicacao { get; set; } = string.Empty;

        [JsonPropertyName("lote")]
        public string? Lote { get; set; }

        [JsonPropertyName("aplicado_por")]
        public string? AplicadoPor { get; set; }

        [JsonPropertyName("observacoes")]
        public string? Observacoes { get; set; }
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

        [JsonPropertyName("hora")]
        public string? Hora { get; set; }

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

        [JsonPropertyName("laboratorio")]
        public string? Laboratorio { get; set; }

        [JsonPropertyName("dose")]
        public string? Dose { get; set; }

        [JsonPropertyName("via_administracao")]
        public string? ViaAdministracao { get; set; }

        [JsonPropertyName("local_aplicacao")]
        public string? LocalAplicacao { get; set; }

        [JsonPropertyName("situacao")]
        public string? Situacao { get; set; }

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

        [JsonPropertyName("hora")]
        public string? Hora { get; set; }

        [JsonPropertyName("data_proxima_dose")]
        public string? DataProximaDose { get; set; }

        [JsonPropertyName("comprovante_url")]
        public string? ComprovanteUrl { get; set; }

        [JsonPropertyName("lote")]
        public string? Lote { get; set; }

        [JsonPropertyName("fabricante")]
        public string? Fabricante { get; set; }

        [JsonPropertyName("laboratorio")]
        public string? Laboratorio { get; set; }

        [JsonPropertyName("dose")]
        public string? Dose { get; set; }

        [JsonPropertyName("via_administracao")]
        public string? ViaAdministracao { get; set; }

        [JsonPropertyName("local_aplicacao")]
        public string? LocalAplicacao { get; set; }

        [JsonPropertyName("situacao")]
        public string? Situacao { get; set; }

        [JsonPropertyName("alerta_reforco")]
        public bool? AlertaReforco { get; set; }

        [JsonPropertyName("observacoes")]
        public string? Observacoes { get; set; }
    }
}
