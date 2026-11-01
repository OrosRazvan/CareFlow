
using CareFlow.Data.Database.Entities;
using Microsoft.AspNetCore.Identity;

namespace CareFlow.Infrastructure.Security;

public class PasswordService : IPasswordService
{
    private readonly PasswordHasher<User> _passwordHasher = new();

    public string HashPassword(string password)
    {
        return _passwordHasher.HashPassword(
            new User(),
            password
        );
    }

    public bool VerifyPassword(
        string password,
        string passwordHash)
    {
        var result = _passwordHasher.VerifyHashedPassword(
            new User(),
            passwordHash,
            password
        );

        return result != PasswordVerificationResult.Failed;
    }
}
