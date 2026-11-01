
using CareFlow.Contracts.Requests.Patients;
using CareFlow.Contracts.Responses.Patients;

namespace CareFlow.Services.Patients;

public interface IPatientService
{
    Task<PagedPatientsResponse> GetAllAsync(
        GetPatientsRequest request,
        CancellationToken cancellationToken = default);

    Task<PatientResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<PatientResponse> CreateAsync(
        CreatePatientRequest request,
        CancellationToken cancellationToken = default);

    Task<PatientResponse?> UpdateAsync(
        Guid id,
        UpdatePatientRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default);
}
