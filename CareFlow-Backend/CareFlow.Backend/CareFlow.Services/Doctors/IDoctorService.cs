
using CareFlow.Contracts.Requests.Doctors;
using CareFlow.Contracts.Responses.Doctors;

namespace CareFlow.Services.Doctors;

public interface IDoctorService
{
    Task<PagedDoctorsResponse> GetAllAsync(
        GetDoctorsRequest request,
        CancellationToken cancellationToken = default);

    Task<DoctorResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<DoctorResponse> CreateAsync(
        CreateDoctorRequest request,
        CancellationToken cancellationToken = default);

    Task<DoctorResponse?> UpdateAsync(
        Guid id,
        UpdateDoctorRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default);
}
