using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using PetLife.Api.Data;
using PetLife.Api.Models;
using PetLife.Api.Services;
using Scalar.AspNetCore;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

string? connectionString = builder.Configuration["MongoDB:ConnectionString"];
string? appName = builder.Configuration["MongoDB:DatabaseName"];
string frontendUrl = builder.Configuration["FrontendSettings:BaseUrl"]
                     ?? throw new InvalidOperationException("Frontend URL não foi configurada.");

builder.Services.AddDbContext<ApplicationDbContext>(options =>
{
    options.UseMongoDB(connectionString, appName);
});
// Origens permitidas no CORS. Em produção, defina a env var
// Cors__AllowedOrigins__0, Cors__AllowedOrigins__1, ... com as URLs do frontend
// (ex.: https://petlife-web.azurewebsites.net). Sem configuração, cai no
// localhost do ambiente de desenvolvimento.

builder.Services.AddCors(options =>
{
    options.AddPolicy("PetLifeCorsPolicy", policy =>
    {
        // Em desenvolvimento o Expo Web (8081), o Vite (5173) e IPs da LAN
        // precisam passar; em produção só a URL do frontend configurada.
        if (builder.Environment.IsDevelopment())
        {
            policy.SetIsOriginAllowed(_ => true);
        }
        else
        {
            policy.WithOrigins(frontendUrl);
        }

        policy.AllowAnyHeader()
              .AllowAnyMethod()
              .WithExposedHeaders(UserRoleResolver.AccessTokenHeader);
    });
});

builder.Services.AddIdentity<User, IdentityRole>(options =>
{
    options.Password.RequireDigit = false;
    options.Password.RequiredLength = 4; // Apenas para simplificar o teste
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequireLowercase = false;
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    // Sem isso o middleware remapeia "role" → ClaimTypes.Role e o
    // [Authorize(Roles = "Tutor")] volta a falhar com 403.
    options.MapInboundClaims = false;
    options.TokenValidationParameters = JwtAuth.CreateTokenValidationParameters(builder.Configuration);
    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = context =>
        {
            var logger = Logger(context.HttpContext);
            var req = context.HttpContext.Request;
            logger.LogInformation(
                "JWT ok {Method} {Path} {Principal}",
                req.Method,
                req.Path,
                JwtAuth.DescribePrincipal(context.Principal));
            return Task.CompletedTask;
        },
        OnAuthenticationFailed = context =>
        {
            var req = context.HttpContext.Request;
            Logger(context.HttpContext).LogWarning(
                context.Exception,
                "JWT falhou {Method} {Path}: {Message}",
                req.Method,
                req.Path,
                context.Exception.Message);
            return Task.CompletedTask;
        },
        OnChallenge = context =>
        {
            var req = context.HttpContext.Request;
            Logger(context.HttpContext).LogWarning(
                "JWT 401 {Method} {Path} error={Error} desc={Description}",
                req.Method,
                req.Path,
                context.Error,
                context.ErrorDescription);
            return Task.CompletedTask;
        },
        OnForbidden = context =>
        {
            var req = context.HttpContext.Request;
            Logger(context.HttpContext).LogWarning(
                "JWT 403 {Method} {Path} {Principal}",
                req.Method,
                req.Path,
                JwtAuth.DescribePrincipal(context.Principal));
            return Task.CompletedTask;
        },
    };
});

builder.Services.Configure<CloudinarySettings>(builder.Configuration.GetSection(CloudinarySettings.SectionName));
builder.Services.Configure<FrontendSettings>(builder.Configuration.GetSection(FrontendSettings.SectionName));
builder.Services.AddScoped<ICloudinaryService, CloudinaryService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IPetService, PetService>();
builder.Services.AddScoped<IVaccineService, VaccineService>();
builder.Services.AddScoped<IDocumentService, DocumentService>();
builder.Services.AddScoped<IConsultaService, ConsultaService>();
builder.Services.AddScoped<IReportService, ReportService>();
builder.Services.AddScoped<ITreatmentService, TreatmentService>();
builder.Services.AddScoped<IPetDiaryService, PetDiaryService>();
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// Rate limiting: limita requisições por IP para mitigar abuso/força bruta.
// Janela fixa de 1 minuto; valores ajustáveis via config (RateLimiting:*).
var rateLimitPermit = builder.Configuration.GetValue("RateLimiting:PermitLimit", 100);
var rateLimitWindowSeconds = builder.Configuration.GetValue("RateLimiting:WindowSeconds", 60);
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
    {
        var chave = context.Connection.RemoteIpAddress?.ToString() ?? "desconhecido";
        return RateLimitPartition.GetFixedWindowLimiter(chave, _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = rateLimitPermit,
            Window = TimeSpan.FromSeconds(rateLimitWindowSeconds),
            QueueLimit = 0,
        });
    });
});

builder.Services.AddAuthorization();
builder.Services.Configure<MailSettings>(builder.Configuration.GetSection("MailSettings"));
builder.Services.AddTransient<IMailService, MailService>();
builder.Services.AddScoped<INotificacaoService, NotificacaoService>();
builder.Services.AddScoped<IEventoRotinaService, EventoRotinaService>();
builder.Services.AddScoped<IShareService, ShareService>();

// Notificações: as classes abaixo "embrulham" os serviços originais (sem alterá-los)
// e criam os avisos depois que eles salvam. Estes registros substituem os de cima
// para as mesmas interfaces. Ver Services/Notificacoes.
builder.Services.AddScoped<ShareService>();
builder.Services.AddScoped<IShareService, ShareServiceComNotificacao>();
builder.Services.AddScoped<ConsultaService>();
builder.Services.AddScoped<IConsultaService, ConsultaServiceComNotificacao>();
builder.Services.AddScoped<VaccineService>();
builder.Services.AddScoped<IVaccineService, VaccineServiceComNotificacao>();
builder.Services.AddScoped<DocumentService>();
builder.Services.AddScoped<IDocumentService, DocumentServiceComNotificacao>();
builder.Services.AddScoped<TreatmentService>();
builder.Services.AddScoped<ITreatmentService, TreatmentServiceComNotificacao>();
builder.Services.AddScoped<PetDiaryService>();
builder.Services.AddScoped<IPetDiaryService, PetDiaryServiceComNotificacao>();

// Lembretes automáticos (RF-10): a cada 15 minutos avisa sobre vacinas (perto de
// vencer e vencidas), rotina, consultas, pedidos sem resposta e doses de remédio.
// Ver Services/Lembretes.
builder.Services.AddScoped<LembreteService>();
builder.Services.AddHostedService<LembretesBackgroundService>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    string[] roleNames = { "Tutor", "Veterinário" };
    foreach (var roleName in roleNames)
    {
        if (!await roleManager.RoleExistsAsync(roleName))
        {
            await roleManager.CreateAsync(new IdentityRole(roleName));
        }
    }
}

// Atualiza vacinas antigas com os campos novos (status/reforço/agendamento),
// evitando falha de leitura em documentos criados antes dessas colunas.
await VacinaLegadoMigration.AplicarAsync(connectionString, appName);

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options =>
    {
        options
            .WithTitle("PetLife API")
            .WithTheme(ScalarTheme.Purple);
    });
}

app.UseCors("PetLifeCorsPolicy");
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.Use(async (ctx, next) =>
{
    await next();
    if (ctx.Response.StatusCode >= 400)
    {
        var logger = ctx.RequestServices.GetRequiredService<ILoggerFactory>().CreateLogger("PetLife.Api.Http");
        logger.LogWarning("{Method} {Path} -> {Status}", ctx.Request.Method, ctx.Request.Path, ctx.Response.StatusCode);
    }
});

app.MapControllers();

app.Run();

static ILogger Logger(HttpContext ctx) =>
    ctx.RequestServices.GetRequiredService<ILoggerFactory>().CreateLogger("PetLife.Api.Jwt");
