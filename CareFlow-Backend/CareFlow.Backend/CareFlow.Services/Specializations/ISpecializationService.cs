
using CareFlow.Contracts.Requests.Specializations;
using CareFlow.Contracts.Responses.Specializations;

namespace CareFlow.Services.Specializations;

public interface ISpecializationService
{
    Task<PagedSpecializationsResponse> GetAllAsync(
        GetSpecializationsRequest request,
        CancellationToken cancellationToken = default);

    Task<SpecializationResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<SpecializationResponse> CreateAsync(
        CreateSpecializationRequest request,
        CancellationToken cancellationToken = default);

    Task<SpecializationResponse?> UpdateAsync(
        Guid id,
        UpdateSpecializationRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default);
}
