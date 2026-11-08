using MongoDB.Bson;
using MongoDB.Driver;

namespace PetLife.Api.Data
{
    /// <summary>
    /// Normaliza documentos legados no startup para que o provider do MongoDB EF
    /// Core consiga lê-los. Trata dois problemas de dados antigos:
    ///
    /// 1. Campos novos do fluxo de vacina (status, reforço, agendamento) ausentes
    ///    em documentos criados antes dessas colunas existirem — o provider falha
    ///    com "Document element is missing for required non-nullable property...".
    ///
    /// 2. Enums gravados como NÚMERO em documentos antigos (ex.: OrigemRegistro = 0).
    ///    Depois que o mapeamento passou a persistir enums como STRING, esses
    ///    documentos numéricos quebram a leitura de vacinas e consultas.
    ///
    /// IMPORTANTE: o provider MongoDB EF Core nomeia os elementos no BSON pelo
    /// NOME DA PROPRIEDADE C# (PascalCase): "ReforcoPendente", "Status", etc. —
    /// NÃO pelo [JsonPropertyName] (que só vale para a serialização HTTP). Por isso
    /// os campos abaixo usam PascalCase.
    ///
    /// Idempotente: só altera o que está no formato antigo, então pode rodar a cada boot.
    /// </summary>
    public static class VacinaLegadoMigration
    {
        public static async Task AplicarAsync(string? connectionString, string? databaseName)
        {
            if (string.IsNullOrWhiteSpace(connectionString) || string.IsNullOrWhiteSpace(databaseName))
            {
                return;
            }

            var database = new MongoClient(connectionString).GetDatabase(databaseName);

            await MigrarVacinasAsync(database.GetCollection<BsonDocument>("vacinas"));
            await MigrarConsultasAsync(database.GetCollection<BsonDocument>("consultas"));
        }

        private static async Task MigrarVacinasAsync(IMongoCollection<BsonDocument> vacinas)
        {
            // Enums numéricos -> string.
            await ConverterEnumNumericoAsync(vacinas, "OrigemRegistro", OrigemRegistro);
            await ConverterEnumNumericoAsync(vacinas, "Status", StatusVacina);

            // Campos novos ausentes -> valores padrão.
            await DefinirSeAusenteAsync(vacinas, "Status", "APLICADA");
            await DefinirSeAusenteAsync(vacinas, "ReforcoPendente", false);
            await DefinirSeAusenteAsync(vacinas, "Reforcos", new BsonArray());
            await DefinirSeAusenteAsync(vacinas, "DataAgendada", BsonNull.Value);
            await DefinirSeAusenteAsync(vacinas, "ProximoReforcoData", BsonNull.Value);
            await DefinirSeAusenteAsync(vacinas, "Hora", BsonNull.Value);
        }

        private static async Task MigrarConsultasAsync(IMongoCollection<BsonDocument> consultas)
        {
            await ConverterEnumNumericoAsync(consultas, "OrigemRegistro", OrigemRegistro);
            await ConverterEnumNumericoAsync(consultas, "Status", StatusConsulta);
        }

        // Converte um campo enum gravado como número para a string correspondente.
        private static async Task ConverterEnumNumericoAsync(
            IMongoCollection<BsonDocument> colecao,
            string campo,
            string[] valores)
        {
            for (var i = 0; i < valores.Length; i++)
            {
                await colecao.UpdateManyAsync(
                    Builders<BsonDocument>.Filter.Eq(campo, i),
                    Builders<BsonDocument>.Update.Set(campo, valores[i]));
            }
        }

        // Define um valor padrão apenas quando o campo não existe no documento.
        private static async Task DefinirSeAusenteAsync(
            IMongoCollection<BsonDocument> colecao,
            string campo,
            BsonValue valorPadrao)
        {
            await colecao.UpdateManyAsync(
                Builders<BsonDocument>.Filter.Exists(campo, false),
                Builders<BsonDocument>.Update.Set(campo, valorPadrao));
        }

        // Ordem = valor numérico do enum no backend.
        private static readonly string[] OrigemRegistro = { "TUTOR", "VETERINARIO" };
        private static readonly string[] StatusVacina = { "AGENDADA", "CONFIRMADA", "APLICADA", "EXPIRADA" };
        private static readonly string[] StatusConsulta = { "SOLICITADA", "CONFIRMADA", "CANCELADA", "REALIZADA", "NAO_COMPARECEU" };
    }
}
