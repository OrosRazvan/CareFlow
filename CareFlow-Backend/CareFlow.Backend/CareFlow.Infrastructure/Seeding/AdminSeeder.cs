
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using CareFlow.Data.Database.Enums;
using CareFlow.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CareFlow.Infrastructure.Seeding;

public static class AdminSeeder
{
    public static async Task SeedAdminAsync(
        IServiceProvider services,
        IConfiguration configuration)
    {
        var enabled = configuration.GetValue<bool>(
            "AdminSeed:Enabled");

        if (!enabled)
            return;

        var email = configuration["AdminSeed:Email"]?
            .Trim().ToLowerInvariant();

        var password = configuration["AdminSeed:Password"];

        var firstName = configuration["AdminSeed:FirstName"];
        var lastName = configuration["AdminSeed:LastName"];

        if (string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(password) ||
            string.IsNullOrWhiteSpace(firstName) ||
            string.IsNullOrWhiteSpace(lastName))
        {
            throw new InvalidOperationException(
                "Admin seed configuration is incomplete.");
        }

        if (password.Length < 12)
        {
            throw new InvalidOperationException(
                "Initial admin password must contain at least 12 characters.");
        }

        using var scope = services.CreateScope();

        var context = scope.ServiceProvider
            .GetRequiredService<CareFlowDbContext>();

        var passwordService = scope.ServiceProvider
            .GetRequiredService<IPasswordService>();

        // Never create another initial admin if one exists.
        var adminExists = await context.Users
            .AnyAsync(x => x.Role == UserRole.Admin);

        if (adminExists)
            return;

        var emailExists = await context.Users
            .AnyAsync(x => x.Email == email);

        if (emailExists)
        {
            throw new InvalidOperationException(
                "Initial admin email is already in use.");
        }

        var admin = new User
        {
            Id = Guid.NewGuid(),
            FirstName = firstName.Trim(),
            LastName = lastName.Trim(),
            Email = email,
            PasswordHash = passwordService.HashPassword(password),
            Role = UserRole.Admin,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        context.Users.Add(admin);

        await context.SaveChangesAsync();
    }
}
