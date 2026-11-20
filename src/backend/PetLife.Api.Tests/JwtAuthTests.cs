using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using PetLife.Api.Models;
using PetLife.Api.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace PetLife.Api.Tests
{
    public class JwtAuthTests
    {
        private readonly IConfiguration _configuration;
        private readonly TokenService _tokenService;
        private readonly TokenValidationParameters _validation;

        public JwtAuthTests()
        {
            var inMemorySettings = new Dictionary<string, string?>
            {
                { "Jwt:Secret", "ChaveSuperSecretaComMaisDeTrintaEDoisCaracteres12345!" },
                { "Jwt:Issuer", "PetLifeApiTest" },
                { "Jwt:Audience", "PetLifeClientsTest" },
                { "Jwt:ExpirationInHours", "12" }
            };

            _configuration = new ConfigurationBuilder()
                .AddInMemoryCollection(inMemorySettings)
                .Build();

            _tokenService = new TokenService(_configuration);
            _validation = JwtAuth.CreateTokenValidationParameters(_configuration);
        }

        [Fact]
        public async Task TokenDeTutor_DeveAutorizarRoleTutorEExporUserId()
        {
            var user = new User
            {
                Id = "tutor-guid-123",
                Name = "Lucas Costa",
                Email = "tutor.lucascosta@petlife.com"
            };

            var principal = await PrincipalDe(_tokenService.GenerateToken(user, "Tutor"));

            Assert.True(principal.IsInRole("Tutor"));
            Assert.False(principal.IsInRole("Veterinário"));
            Assert.Equal("tutor-guid-123", JwtAuth.GetUserId(principal));
        }

        [Fact]
        public async Task TokenDeVeterinario_NaoDeveEstarEmRoleTutor()
        {
            var user = new User
            {
                Id = "vet-guid-456",
                Name = "Dra. Paula",
                Email = "paula.vet@petlife.com",
                Crmv = "MG-98765"
            };

            var principal = await PrincipalDe(_tokenService.GenerateToken(user, "Veterinário"));

            Assert.True(principal.IsInRole("Veterinário"));
            Assert.False(principal.IsInRole("Tutor"));
            Assert.Equal("vet-guid-456", JwtAuth.GetUserId(principal));
        }

        [Fact]
        public async Task MapInboundClaimsDoJwtBearer_QuebraIsInRoleComRoleClaimTypeCurto()
        {
            var user = new User
            {
                Id = "tutor-guid-123",
                Name = "Lucas Costa",
                Email = "tutor.lucascosta@petlife.com"
            };

            var principal = await PrincipalDe(_tokenService.GenerateToken(user, "Tutor"));
            Assert.True(principal.IsInRole("Tutor"));

            var remapeado = RemapearClaimsComoJwtBearer(principal);
            Assert.False(remapeado.IsInRole("Tutor"));
        }

        private async Task<ClaimsPrincipal> PrincipalDe(string token)
        {
            var handler = new JsonWebTokenHandler();
            var resultado = await handler.ValidateTokenAsync(token, _validation);

            Assert.True(resultado.IsValid, resultado.Exception?.Message);
            Assert.NotNull(resultado.ClaimsIdentity);

            return new ClaimsPrincipal(resultado.ClaimsIdentity);
        }

        /// <summary>
        /// Replica o MapInboundClaims=true do JwtBearer: "role" vira ClaimTypes.Role.
        /// Com RoleClaimType = "role", IsInRole("Tutor") deixa de funcionar.
        /// </summary>
        private static ClaimsPrincipal RemapearClaimsComoJwtBearer(ClaimsPrincipal origem)
        {
            var identidade = origem.Identities.First();
            var claims = identidade.Claims.Select(claim =>
            {
                if (JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.TryGetValue(claim.Type, out var mapped))
                {
                    return new Claim(mapped, claim.Value, claim.ValueType, claim.Issuer, claim.OriginalIssuer);
                }
                return claim;
            });

            return new ClaimsPrincipal(
                new ClaimsIdentity(claims, identidade.AuthenticationType, identidade.NameClaimType, identidade.RoleClaimType));
        }
    }
}
