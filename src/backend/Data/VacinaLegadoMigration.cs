using MongoDB.Bson;
using MongoDB.Driver;

namespace PetLife.Api.Data
{
    /// <summary>
    /// Preenche, uma única vez no startup, os campos novos do fluxo de vacina
    /// (status, reforço e agendamento) nos documentos antigos que foram criados
    /// antes dessas colunas existirem. Sem isso, o provider do MongoDB EF Core
    /// falha ao ler esses documentos ("Document element is missing for required
    /// non-nullable property 'ReforcoPendente'").
    ///
    /// A operação é idempotente: só altera documentos onde o campo está ausente,
    /// então pode rodar a cada boot sem efeito colateral.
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
            var vacinas = database.GetCollection<BsonDocument>("vacinas");

            // Vacinas antigas já eram aplicações concluídas: status = APLICADA.
            await vacinas.UpdateManyAsync(
                Builders<BsonDocument>.Filter.Exists("status", false),
                Builders<BsonDocument>.Update.Set("status", "APLICADA"));

            // Sem reforço pendente por padrão.
            await vacinas.UpdateManyAsync(
                Builders<BsonDocument>.Filter.Exists("reforco_pendente", false),
                Builders<BsonDocument>.Update.Set("reforco_pendente", false));

            // Lista de reforços vazia (o provider não aceita a coleção ausente).
            await vacinas.UpdateManyAsync(
                Builders<BsonDocument>.Filter.Exists("reforcos", false),
                Builders<BsonDocument>.Update.Set("reforcos", new BsonArray()));

            // Campos de agendamento ficam nulos nos registros antigos (não agendados).
            await vacinas.UpdateManyAsync(
                Builders<BsonDocument>.Filter.Exists("data_agendada", false),
                Builders<BsonDocument>.Update.Set("data_agendada", BsonNull.Value));

            await vacinas.UpdateManyAsync(
                Builders<BsonDocument>.Filter.Exists("proximo_reforco_data", false),
                Builders<BsonDocument>.Update.Set("proximo_reforco_data", BsonNull.Value));

            await vacinas.UpdateManyAsync(
                Builders<BsonDocument>.Filter.Exists("hora", false),
                Builders<BsonDocument>.Update.Set("hora", BsonNull.Value));
        }
    }
}
