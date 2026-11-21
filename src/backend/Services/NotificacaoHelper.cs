using System.Globalization;
using Microsoft.EntityFrameworkCore;
using PetLife.Api.Data;

namespace PetLife.Api.Services
{
    /// Funções de apoio usadas pelos serviços que geram notificações
    /// (compartilhamento, consultas, vacinas, documentos, tratamentos e diário).
    internal static class NotificacaoHelper
    {
        public static async Task<string> NomeDoUsuarioAsync(ApplicationDbContext context, string? userId, string padrao)
        {
            if (string.IsNullOrWhiteSpace(userId)) return padrao;

            var nome = await context.Users
                .Where(u => u.Id == userId)
                .Select(u => u.Name)
                .FirstOrDefaultAsync();
            return string.IsNullOrWhiteSpace(nome) ? padrao : nome;
        }

        public static async Task<string> NomeDoPetAsync(ApplicationDbContext context, string petId)
        {
            var nome = await context.Pets
                .Where(p => p.Id == petId)
                .Select(p => p.Nome)
                .FirstOrDefaultAsync();
            return string.IsNullOrWhiteSpace(nome) ? "um pet" : nome;
        }

        public static async Task<string?> TutorDoPetAsync(ApplicationDbContext context, string petId)
        {
            return await context.Pets
                .Where(p => p.Id == petId)
                .Select(p => p.TutorId)
                .FirstOrDefaultAsync();
        }

        // Veterinários que têm acesso ao pet (o tutor compartilhou com eles).
        public static async Task<List<string>> VetsDoPetAsync(ApplicationDbContext context, string petId)
        {
            var vets = await context.Shares
                .Where(s => s.PetId == petId)
                .Select(s => s.VetId)
                .ToListAsync();
            return vets.Where(v => !string.IsNullOrWhiteSpace(v)).Distinct().ToList();
        }

        // Converte "2026-11-20" em "20/11/2026"; se não conseguir, devolve o texto original.
        public static string FormatarData(string? data)
        {
            if (string.IsNullOrWhiteSpace(data)) return string.Empty;
            return DateTime.TryParse(data, CultureInfo.InvariantCulture, DateTimeStyles.None, out var d)
                ? d.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture)
                : data;
        }

        // Uma falha ao notificar não deve desfazer a operação principal, que já foi salva.
        public static async Task NotificarAsync(
            INotificacaoService notificacaoService,
            string? userId,
            string titulo,
            string mensagem,
            string tipo,
            string? referenciaId)
        {
            if (string.IsNullOrWhiteSpace(userId)) return;
            try
            {
                await notificacaoService.CriarAsync(userId, titulo, mensagem, tipo, referenciaId);
            }
            catch (Exception ex)
            {
                Console.WriteLine("Erro ao criar notificação: " + ex.Message);
            }
        }
    }
}
