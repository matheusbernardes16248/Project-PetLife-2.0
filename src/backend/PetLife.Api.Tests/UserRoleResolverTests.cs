namespace PetLife.Api.Tests;

using PetLife.Api.Services;

public class UserRoleResolverTests
{
    [Fact]
    public void Resolve_ComVeterinarioETutorSemCrmv_DeveUsarTutor()
    {
        var role = UserRoleResolver.Resolve(["Tutor", "Veterinário"], null);

        Assert.Equal(UserRoleResolver.Tutor, role);
    }

    [Fact]
    public void Resolve_SemRoles_DeveUsarTutor()
    {
        var role = UserRoleResolver.Resolve([], null);

        Assert.Equal(UserRoleResolver.Tutor, role);
    }

    [Fact]
    public void Resolve_SomenteVeterinarioSemCrmv_DeveUsarTutor()
    {
        var role = UserRoleResolver.Resolve(["Veterinário"], null);

        Assert.Equal(UserRoleResolver.Tutor, role);
    }

    [Fact]
    public void Resolve_ComVeterinarioECrmvValido_DeveManterVeterinario()
    {
        var role = UserRoleResolver.Resolve(["Veterinário"], "MG-1234");

        Assert.Equal(UserRoleResolver.Veterinario, role);
    }

    [Fact]
    public void Resolve_ComTutorECrmvValido_DeveManterTutor()
    {
        var role = UserRoleResolver.Resolve(["Tutor"], "MG-12345");

        Assert.Equal(UserRoleResolver.Tutor, role);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("12")]
    [InlineData("MG-12")]
    public void HasValidCrmv_ComValorInsuficiente_DeveSerFalso(string? crmv)
    {
        Assert.False(UserRoleResolver.HasValidCrmv(crmv));
    }

    [Theory]
    [InlineData("MG-1234")]
    [InlineData("CRMV-SP 00000")]
    [InlineData("1234")]
    public void HasValidCrmv_ComPeloMenosQuatroDigitos_DeveSerVerdadeiro(string crmv)
    {
        Assert.True(UserRoleResolver.HasValidCrmv(crmv));
    }

    [Fact]
    public void Resolve_ComCrmvDeDoisDigitos_DeveUsarTutor()
    {
        var role = UserRoleResolver.Resolve(["Veterinário"], "12");

        Assert.Equal(UserRoleResolver.Tutor, role);
    }

    [Fact]
    public void IsKnownRole_DeveAceitarApenasTutorEVeterinario()
    {
        Assert.True(UserRoleResolver.IsKnownRole("Tutor"));
        Assert.True(UserRoleResolver.IsKnownRole("Veterinário"));
        Assert.False(UserRoleResolver.IsKnownRole("Admin"));
        Assert.False(UserRoleResolver.IsKnownRole(null));
    }
}
