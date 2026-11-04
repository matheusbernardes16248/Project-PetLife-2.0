using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    /// <summary>
    /// Envolve o DocumentService original (sem alterá-lo) e avisa o tutor
    /// quando outra pessoa (o veterinário) adiciona um documento ao prontuário do pet.
    /// </summary>
    public class DocumentServiceComNotificacao(
        DocumentService original,
        ApplicationDbContext context,
        INotificacaoService notificacaoService) : IDocumentService
    {
        private readonly DocumentService _original = original;
        private readonly ApplicationDbContext _context = context;
        private readonly INotificacaoService _notificacaoService = notificacaoService;

        public Task<IEnumerable<Document>> GetAllAsync(string? petId = null) => _original.GetAllAsync(petId);

        public Task<Document?> GetByIdAsync(string id) => _original.GetByIdAsync(id);

        public Task<Document?> UpdateAsync(string id, UpdateDocumentDto dto) => _original.UpdateAsync(id, dto);

        public Task<bool> DeleteAsync(string id, string? solicitanteId = null) => _original.DeleteAsync(id, solicitanteId);

        public async Task<Document> CreateAsync(CreateDocumentDto dto)
        {
            var documento = await _original.CreateAsync(dto);

            // Anexos de consulta não geram aviso próprio: a consulta já notifica.
            var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, documento.PetId);
            if (string.IsNullOrWhiteSpace(documento.ConsultaId)
                && !string.IsNullOrWhiteSpace(tutorId)
                && !string.Equals(tutorId, documento.UsuarioId, StringComparison.Ordinal))
            {
                var autor = await NotificacaoHelper.NomeDoUsuarioAsync(_context, documento.UsuarioId, "O veterinário");
                var pet = await NotificacaoHelper.NomeDoPetAsync(_context, documento.PetId);
                await NotificacaoHelper.NotificarAsync(
                    _notificacaoService,
                    tutorId,
                    "Novo documento no prontuário",
                    $"{autor} adicionou \"{documento.Titulo}\" ao prontuário de {pet}.",
                    "documento_adicionado",
                    documento.Id);
            }

            return documento;
        }
    }
}
