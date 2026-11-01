
using CareFlow.Contracts.Requests.Auth;
using CareFlow.Contracts.Responses.Auth;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using CareFlow.Data.Database.Enums;
using CareFlow.Infrastructure.Authentication;
using CareFlow.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace CareFlow.Services.Auth;

public class AuthService : IAuthService
{
    private readonly CareFlowDbContext _context;
    private readonly IPasswordService _passwordService;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly JwtSettings _jwtSettings;

    public AuthService(
        CareFlowDbContext context,
        IPasswordService passwordService,
        IJwtTokenService jwtTokenService,
        IOptions<JwtSettings> jwtSettings)
    {
        _context = context;
        _passwordService = passwordService;
        _jwtTokenService = jwtTokenService;
        _jwtSettings = jwtSettings.Value;
    }

    public async Task<UserResponse> RegisterAsync(
        RegisterRequest request,
        CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        if (!Enum.IsDefined(typeof(UserRole), request.Role))
        {
            throw new ArgumentException("Invalid user role.");
        }

        if (await _context.Users.AnyAsync(
            x => x.Email == email,
            cancellationToken))
        {
            throw new InvalidOperationException(
                "An account with this email already exists.");
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = email,
            PasswordHash = _passwordService.HashPassword(
                request.Password),
            Role = (UserRole)request.Role,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);

        await _context.SaveChangesAsync(cancellationToken);

        return MapUser(user);
    }

    public async Task<AuthResponse?> LoginAsync(
        LoginRequest request,
        CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        var user = await _context.Users
            .FirstOrDefaultAsync(
                x => x.Email == email && x.IsActive,
                cancellationToken);

        if (user is null ||
            !_passwordService.VerifyPassword(
                request.Password,
                user.PasswordHash))
        {
            return null;
        }

        return await CreateAuthResponseAsync(
            user,
            cancellationToken);
    }

    public async Task<AuthResponse?> RefreshTokenAsync(
        RefreshTokenRequest request,
        CancellationToken cancellationToken = default)
    {
        var hash = TokenGenerator.HashToken(
            request.RefreshToken);

        var token = await _context.UserTokens
            .Include(x => x.User)
            .FirstOrDefaultAsync(
                x => x.TokenHash == hash &&
                     x.Type == TokenType.RefreshToken,
                cancellationToken);

        if (token is null ||
            token.IsUsed ||
            token.RevokedAt != null ||
            token.ExpiresAt <= DateTime.UtcNow ||
            !token.User.IsActive)
        {
            return null;
        }

        token.IsUsed = true;
        token.RevokedAt = DateTime.UtcNow;

        return await CreateAuthResponseAsync(
            token.User,
            cancellationToken);
    }

    public async Task LogoutAsync(
        Guid userId,
        LogoutRequest request,
        CancellationToken cancellationToken = default)
    {
        var hash = TokenGenerator.HashToken(
            request.RefreshToken);

        var token = await _context.UserTokens
            .FirstOrDefaultAsync(
                x => x.UserId == userId &&
                     x.TokenHash == hash &&
                     x.Type == TokenType.RefreshToken,
                cancellationToken);

        if (token is null ||
            token.IsUsed ||
            token.RevokedAt != null)
        {
            return;
        }

        token.IsUsed = true;
        token.RevokedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);
    }

    public Task ForgotPasswordAsync(
        ForgotPasswordRequest request,
        CancellationToken cancellationToken = default)
    {
        return Task.CompletedTask;
    }

    public async Task<bool> ChangePasswordAsync(
        Guid userId,
        ChangePasswordRequest request,
        CancellationToken cancellationToken = default)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(
                x => x.Id == userId && x.IsActive,
                cancellationToken);

        if (user is null)
        {
            return false;
        }

        if (!_passwordService.VerifyPassword(
            request.CurrentPassword,
            user.PasswordHash))
        {
            return false;
        }

        if (request.CurrentPassword == request.NewPassword)
        {
            return false;
        }

        if (request.NewPassword != request.ConfirmNewPassword)
        {
            return false;
        }

        user.PasswordHash = _passwordService.HashPassword(
            request.NewPassword);

        user.UpdatedAt = DateTime.UtcNow;

        var activeTokens = await _context.UserTokens
            .Where(x =>
                x.UserId == userId &&
                x.RevokedAt == null &&
                !x.IsUsed)
            .ToListAsync(cancellationToken);

        foreach (var token in activeTokens)
        {
            token.IsUsed = true;
            token.RevokedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    private async Task<AuthResponse> CreateAuthResponseAsync(
        User user,
        CancellationToken cancellationToken)
    {
        var accessToken =
            _jwtTokenService.GenerateAccessToken(user);

        var refreshToken =
            TokenGenerator.GenerateToken();

        var expiresAt =
            _jwtTokenService.GetAccessTokenExpiration();

        _context.UserTokens.Add(new UserToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            Type = TokenType.RefreshToken,
            TokenHash = TokenGenerator.HashToken(
                refreshToken),
            ExpiresAt = DateTime.UtcNow.AddDays(
                _jwtSettings.RefreshTokenExpirationDays),
            CreatedAt = DateTime.UtcNow
        });

        await _context.SaveChangesAsync(cancellationToken);

        return new AuthResponse
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            AccessTokenExpiresAt = expiresAt,
            User = MapUser(user)
        };
    }

    private static UserResponse MapUser(User user)
    {
        return new UserResponse
        {
            Id = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            Role = user.Role.ToString(),
            IsActive = user.IsActive
        };
    }
}
