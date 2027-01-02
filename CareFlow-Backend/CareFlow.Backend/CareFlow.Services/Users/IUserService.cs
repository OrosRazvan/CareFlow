using CareFlow.Contracts.Requests.Users;
using CareFlow.Contracts.Responses.Users;

namespace CareFlow.Services.Users;

public interface IUserService
{
    Task<PagedUsersResponse> GetUsersAsync(
        GetUsersRequest request,
        CancellationToken cancellationToken = default);

    Task<UserDetailsResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<UserDetailsResponse> CreateAsync(
        CreateUserRequest request,
        CancellationToken cancellationToken = default);

    Task<UserDetailsResponse?> UpdateAsync(
        Guid id,
        UpdateUserRequest request,
        CancellationToken cancellationToken = default);

    Task<UserDetailsResponse?> UpdateStatusAsync(
        Guid id,
        Guid currentUserId,
        UpdateUserStatusRequest request,
        CancellationToken cancellationToken = default);

    Task<UserDetailsResponse?> UpdateRoleAsync(
        Guid id,
        Guid currentUserId,
        UpdateUserRoleRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        Guid id,
        Guid currentUserId,
        CancellationToken cancellationToken = default);
}