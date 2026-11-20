using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace PetLife.Api.Services
{
    /// <summary>
    /// Parâmetros JWT compartilhados entre a API e os testes.
    /// No .NET 8/9 o JsonWebTokenHandler não mapeia claims inbound: a claim
    /// gravada como ClaimTypes.Role sai no token como "role".
    /// </summary>
    public static class JwtAuth
    {
        public const string RoleClaimType = "role";
        public const string NameClaimType = "unique_name";

        public static TokenValidationParameters CreateTokenValidationParameters(IConfiguration configuration)
        {
            var secret = configuration["Jwt:Secret"] ?? "PetLife_Super_Secret_Key_Distributed_Apps_2026_PUC_Minas!";
            var issuer = configuration["Jwt:Issuer"] ?? "PetLifeApi";
            var audience = configuration["Jwt:Audience"] ?? "PetLifeClients";

            return new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret)),
                ValidateIssuer = true,
                ValidIssuer = issuer,
                ValidateAudience = true,
                ValidAudience = audience,
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero,
                RoleClaimType = RoleClaimType,
                NameClaimType = NameClaimType,
            };
        }

        public static string? GetUserId(ClaimsPrincipal user)
        {
            return user.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? user.FindFirst("nameid")?.Value
                ?? user.FindFirst(JwtRegisteredClaimNames.Sub)?.Value
                ?? user.FindFirst("sub")?.Value;
        }

        /// <summary>
        /// Resumo das claims de papel/id para log. Não inclui o JWT.
        /// </summary>
        public static string DescribePrincipal(ClaimsPrincipal? user)
        {
            if (user?.Identity?.IsAuthenticated != true)
            {
                return "anonimo";
            }

            var tipos = new HashSet<string>(StringComparer.Ordinal)
            {
                RoleClaimType,
                ClaimTypes.Role,
                "nameid",
                ClaimTypes.NameIdentifier,
                JwtRegisteredClaimNames.Sub,
                "sub",
            };

            var claims = user.Claims
                .Where(c => tipos.Contains(c.Type))
                .Select(c => $"{NomeCurtoDaClaim(c.Type)}={c.Value}");

            return $"IsInRole(Tutor)={user.IsInRole("Tutor")} claims=[{string.Join(", ", claims)}]";
        }

        private static string NomeCurtoDaClaim(string type) => type switch
        {
            ClaimTypes.Role => "role(uri)",
            ClaimTypes.NameIdentifier => "nameid(uri)",
            JwtRegisteredClaimNames.Sub => "sub",
            _ => type,
        };
    }
}
