
using CareFlow.Contracts.Requests.MedicalRecords;
using CareFlow.Contracts.Responses.MedicalRecords;

namespace CareFlow.Services.MedicalRecords;

public interface IMedicalRecordService
{
    Task<PagedMedicalRecordsResponse> GetAllAsync(
        GetMedicalRecordsRequest request,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<MedicalRecordResponse?> GetByIdAsync(
        Guid id,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<MedicalRecordResponse> CreateAsync(
        CreateMedicalRecordRequest request,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<MedicalRecordResponse?> UpdateAsync(
        Guid id,
        UpdateMedicalRecordRequest request,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<Guid?> GetDoctorIdByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}
