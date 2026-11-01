
using CareFlow.Contracts.Responses.DatabaseReports;

namespace CareFlow.Services.DatabaseReports;

public interface IDatabaseReportsService
{
    Task<List<PatientPrescriptionReportResponse>> GetPatientPrescriptionsAsync(
        Guid patientId,
        CancellationToken cancellationToken = default);

    Task<List<DoctorActivityReportResponse>> GetDoctorActivityAsync(
        Guid doctorId,
        int year,
        CancellationToken cancellationToken = default);

    Task<PatientAgeResponse?> GetPatientAgeAsync(
        Guid patientId,
        CancellationToken cancellationToken = default);

    Task<PatientAppointmentsCountResponse?> GetPatientAppointmentsCountAsync(
        Guid patientId,
        CancellationToken cancellationToken = default);

    Task<DoctorAppointmentsCountResponse?> GetDoctorAppointmentsCountAsync(
        Guid doctorId,
        CancellationToken cancellationToken = default);

    Task<Guid?> GetDoctorIdByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<bool> DoctorHasPatientAsync(
        Guid doctorId,
        Guid patientId,
        CancellationToken cancellationToken = default);
}
