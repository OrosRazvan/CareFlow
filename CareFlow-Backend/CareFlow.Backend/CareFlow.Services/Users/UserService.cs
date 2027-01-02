
using CareFlow.Contracts.Requests.Users;
using CareFlow.Contracts.Responses.Users;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using CareFlow.Data.Database.Enums;
using CareFlow.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;

namespace CareFlow.Services.Users;

public class UserService : IUserService
{
    private readonly CareFlowDbContext _context;
    private readonly IPasswordService _passwordService;

    public UserService(
        CareFlowDbContext context,
        IPasswordService passwordService)
    {
        _context = context;
        _passwordService = passwordService;
    }

    public async Task<PagedUsersResponse> GetUsersAsync(
        GetUsersRequest request,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Users
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim();

            query = query.Where(x =>
                x.FirstName.Contains(search) ||
                x.LastName.Contains(search) ||
                x.Email.Contains(search));
        }

        if (request.Role.HasValue)
        {
            var role = (UserRole)request.Role.Value;

            query = query.Where(x => x.Role == role);
        }

        if (request.IsActive.HasValue)
        {
            query = query.Where(
                x => x.IsActive == request.IsActive.Value);
        }

        var totalCount = await query.CountAsync(
            cancellationToken);

        var pageIndex = (long)request.Page - 1;
        var skip = pageIndex * request.PageSize;

        if (skip > int.MaxValue)
        {
            return new PagedUsersResponse
            {
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize,
                TotalPages = (int)Math.Ceiling(
                    totalCount / (double)request.PageSize)
            };
        }

        var users = await query
            .OrderBy(x => x.FirstName)
            .ThenBy(x => x.LastName)
            .ThenBy(x => x.Id)
            .Skip((int)skip)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedUsersResponse
        {
            Items = users.Select(MapUser).ToList(),
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize,
            TotalPages = (int)Math.Ceiling(
                totalCount / (double)request.PageSize)
        };
    }

    public async Task<UserDetailsResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var user = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        return user is null ? null : MapUser(user);
    }

    public async Task<UserDetailsResponse> CreateAsync(
        CreateUserRequest request,
        CancellationToken cancellationToken = default)
    {
        var firstName = request.FirstName.Trim();
        var lastName = request.LastName.Trim();
        var email = request.Email.Trim().ToLowerInvariant();

        if (firstName.Length < 2 || firstName.Length > 100)
        {
            throw new ArgumentException(
                "First name must contain between 2 and 100 characters.");
        }

        if (lastName.Length < 2 || lastName.Length > 100)
        {
            throw new ArgumentException(
                "Last name must contain between 2 and 100 characters.");
        }

        if (string.IsNullOrWhiteSpace(request.Password) ||
            request.Password.Length < 8 ||
            request.Password.Length > 128)
        {
            throw new ArgumentException(
                "Password must contain between 8 and 128 characters.");
        }

        if (!request.Role.HasValue ||
            !Enum.IsDefined(
                typeof(UserRole),
                request.Role.Value))
        {
            throw new ArgumentException(
                "Invalid user role.");
        }

        var emailExists = await _context.Users
            .AnyAsync(
                x => x.Email == email,
                cancellationToken);

        if (emailExists)
        {
            throw new InvalidOperationException(
                "An account with this email already exists.");
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            FirstName = firstName,
            LastName = lastName,
            Email = email,
            PasswordHash = _passwordService.HashPassword(
                request.Password),
            Role = (UserRole)request.Role.Value,
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);

        await _context.SaveChangesAsync(cancellationToken);

        return MapUser(user);
    }

    public async Task<UserDetailsResponse?> UpdateAsync(
        Guid id,
        UpdateUserRequest request,
        CancellationToken cancellationToken = default)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (user is null)
        {
            return null;
        }

        var email = request.Email.Trim().ToLowerInvariant();

        var emailExists = await _context.Users
            .AnyAsync(
                x => x.Email == email && x.Id != id,
                cancellationToken);

        if (emailExists)
        {
            throw new InvalidOperationException(
                "An account with this email already exists.");
        }

        user.FirstName = request.FirstName.Trim();
        user.LastName = request.LastName.Trim();
        user.Email = email;
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return MapUser(user);
    }

    public async Task<UserDetailsResponse?> UpdateStatusAsync(
        Guid id,
        Guid currentUserId,
        UpdateUserStatusRequest request,
        CancellationToken cancellationToken = default)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (user is null)
        {
            return null;
        }

        var isActive = request.IsActive!.Value;

        if (id == currentUserId && !isActive)
        {
            throw new ArgumentException(
                "You cannot deactivate your own account.");
        }

        if (user.Role == UserRole.Admin &&
            user.IsActive &&
            !isActive)
        {
            await EnsureAnotherActiveAdminAsync(
                user.Id,
                cancellationToken);
        }

        if (user.IsActive == isActive)
        {
            return MapUser(user);
        }

        user.IsActive = isActive;
        user.UpdatedAt = DateTime.UtcNow;

        if (!isActive)
        {
            await RevokeTokensAsync(
                user.Id,
                cancellationToken);
        }

        await _context.SaveChangesAsync(cancellationToken);

        return MapUser(user);
    }

    public async Task<UserDetailsResponse?> UpdateRoleAsync(
        Guid id,
        Guid currentUserId,
        UpdateUserRoleRequest request,
        CancellationToken cancellationToken = default)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (user is null)
        {
            return null;
        }

        var newRole = (UserRole)request.Role!.Value;

        if (!Enum.IsDefined(typeof(UserRole), newRole))
        {
            throw new ArgumentException(
                "Invalid user role.");
        }

        if (id == currentUserId &&
            newRole != UserRole.Admin)
        {
            throw new ArgumentException(
                "You cannot remove your own administrator role.");
        }

        if (user.Role == UserRole.Admin &&
            user.IsActive &&
            newRole != UserRole.Admin)
        {
            await EnsureAnotherActiveAdminAsync(
                user.Id,
                cancellationToken);
        }

        if (user.Role == newRole)
        {
            return MapUser(user);
        }

        var hasDoctorProfile = await _context.Doctors
            .AnyAsync(
                x => x.UserId == id,
                cancellationToken);

        if (hasDoctorProfile && newRole != UserRole.Doctor)
        {
            throw new InvalidOperationException(
                "Cannot change the role of an account linked to a doctor profile. Unlink the doctor profile first.");
        }

        user.Role = newRole;
        user.UpdatedAt = DateTime.UtcNow;

        await RevokeTokensAsync(
            user.Id,
            cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        return MapUser(user);
    }

    public async Task<bool> DeleteAsync(
        Guid id,
        Guid currentUserId,
        CancellationToken cancellationToken = default)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (user is null)
        {
            return false;
        }

        if (id == currentUserId)
        {
            throw new ArgumentException(
                "You cannot delete your own account.");
        }

        if (user.Role == UserRole.Admin && user.IsActive)
        {
            await EnsureAnotherActiveAdminAsync(
                user.Id,
                cancellationToken);
        }

        var hasDoctorProfile = await _context.Doctors
            .AnyAsync(
                x => x.UserId == id,
                cancellationToken);

        if (hasDoctorProfile)
        {
            throw new InvalidOperationException(
                "Cannot delete an account linked to a doctor profile. Deactivate it instead.");
        }

        var tokens = await _context.UserTokens
            .Where(x => x.UserId == id)
            .ToListAsync(cancellationToken);

        _context.UserTokens.RemoveRange(tokens);
        _context.Users.Remove(user);

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    private async Task EnsureAnotherActiveAdminAsync(
        Guid excludedUserId,
        CancellationToken cancellationToken)
    {
        var anotherAdminExists = await _context.Users
            .AnyAsync(
                x => x.Id != excludedUserId &&
                     x.Role == UserRole.Admin &&
                     x.IsActive,
                cancellationToken);

        if (!anotherAdminExists)
        {
            throw new InvalidOperationException(
                "At least one active administrator must remain.");
        }
    }

    private async Task RevokeTokensAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var tokens = await _context.UserTokens
            .Where(x =>
                x.UserId == userId &&
                x.RevokedAt == null &&
                !x.IsUsed)
            .ToListAsync(cancellationToken);

        var now = DateTime.UtcNow;

        foreach (var token in tokens)
        {
            token.IsUsed = true;
            token.RevokedAt = now;
        }
    }

    private static UserDetailsResponse MapUser(User user)
    {
        return new UserDetailsResponse
        {
            Id = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            Role = user.Role.ToString(),
            IsActive = user.IsActive,
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt
        };
    }
}
