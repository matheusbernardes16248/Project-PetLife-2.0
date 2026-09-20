using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

public class EventoRotina
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    public string? PetId { get; set; }

    public string Servico { get; set; } = string.Empty;

    public string Tipo { get; set; } = string.Empty;

    public DateTime DataHora { get; set; }

    public bool Recorrente { get; set; }

    public int? IntervaloDias { get; set; }
}