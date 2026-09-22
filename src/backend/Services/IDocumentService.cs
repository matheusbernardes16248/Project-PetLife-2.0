using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    // RF-05: Repositório de Documentos Clínicos
    public interface IDocumentService
    {
        Task<IEnumerable<Document>> GetAllAsync(string? petId = null);
        Task<Document?> GetByIdAsync(string id);
        Task<Document> CreateAsync(CreateDocumentDto dto);
        Task<Document?> UpdateAsync(string id, UpdateDocumentDto dto);
        // solicitanteId: quando informado, valida a regra de autoria (só o autor pode excluir).
        Task<bool> DeleteAsync(string id, string? solicitanteId = null);
    }
}
