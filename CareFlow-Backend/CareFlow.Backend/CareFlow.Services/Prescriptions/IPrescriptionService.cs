
using CareFlow.Contracts.Requests.Prescriptions;
using CareFlow.Contracts.Responses.Prescriptions;

namespace CareFlow.Services.Prescriptions;

public interface IPrescriptionService
{
    Task<PagedPrescriptionsResponse> GetAllAsync(
        GetPrescriptionsRequest request,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<PrescriptionResponse?> GetByIdAsync(
        Guid id,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<PrescriptionResponse> CreateAsync(
        CreatePrescriptionRequest request,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<PrescriptionResponse?> UpdateAsync(
        Guid id,
        UpdatePrescriptionRequest request,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        Guid id,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<Guid?> GetDoctorIdByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}
