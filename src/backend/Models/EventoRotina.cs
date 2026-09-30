using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace PetLife.Api.Models;

public class EventoRotina
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    public string? UserId { get; set; }

    public string? PetId { get; set; }

    public string Tipo { get; set; } = string.Empty;

    public DateTime DataHora { get; set; }

    public bool Recorrente { get; set; }

    public int? IntervaloDias { get; set; }

    public string? Observacoes { get; set; }


    public string Status { get; set; } = "agendado";
}