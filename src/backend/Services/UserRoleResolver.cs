namespace PetLife.Api.Services;

public static class UserRoleResolver
{
    public const string Tutor = "Tutor";
    public const string Veterinario = "Veterinário";
    public const string AccessTokenHeader = "X-Access-Token";

    public static bool IsKnownRole(string? role) =>
        role == Tutor || role == Veterinario;

    public static bool HasValidCrmv(string? crmv)
    {
        if (string.IsNullOrWhiteSpace(crmv))
        {
            return false;
        }

        var digits = 0;
        foreach (var character in crmv)
        {
            if (char.IsDigit(character))
            {
                digits++;
                if (digits >= 4)
                {
                    return true;
                }
            }
        }

        return false;
    }

    public static string Resolve(IEnumerable<string> roles, string? crmv)
    {
        if (!HasValidCrmv(crmv))
        {
            return Tutor;
        }

        foreach (var role in roles)
        {
            if (role == Veterinario)
            {
                return Veterinario;
            }
        }

        return roles.FirstOrDefault() ?? Tutor;
    }
}
