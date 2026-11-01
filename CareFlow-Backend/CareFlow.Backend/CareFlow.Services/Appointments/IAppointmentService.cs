
using CareFlow.Contracts.Requests.Appointments;
using CareFlow.Contracts.Responses.Appointments;

namespace CareFlow.Services.Appointments;

public interface IAppointmentService
{
    Task<PagedAppointmentsResponse> GetAllAsync(
        GetAppointmentsRequest request,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<AppointmentResponse?> GetByIdAsync(
        Guid id,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<AppointmentResponse> CreateAsync(
        CreateAppointmentRequest request,
        CancellationToken cancellationToken = default);

    Task<AppointmentResponse?> UpdateAsync(
        Guid id,
        UpdateAppointmentRequest request,
        CancellationToken cancellationToken = default);

    Task<AppointmentResponse?> UpdateStatusAsync(
        Guid id,
        UpdateAppointmentStatusRequest request,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<Guid?> GetDoctorIdByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}
