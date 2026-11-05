namespace PetLife.Api.Services
{
    // Roda junto com a API e, de hora em hora, cria os lembretes automáticos.
    public class LembretesBackgroundService(IServiceScopeFactory scopeFactory, ILogger<LembretesBackgroundService> logger) : BackgroundService
    {
        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            // Espera a API terminar de subir.
            await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    using var scope = scopeFactory.CreateScope();
                    var lembretes = scope.ServiceProvider.GetRequiredService<LembreteService>();
                    var criados = await lembretes.GerarLembretesAsync(DateTime.UtcNow);
                    logger.LogInformation("Lembretes criados: {Quantidade}", criados);
                }
                catch (Exception ex)
                {
                    // Se der erro, a API continua no ar e tenta de novo na próxima hora.
                    logger.LogError(ex, "Erro ao criar os lembretes.");
                }

                await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
            }
        }
    }
}
