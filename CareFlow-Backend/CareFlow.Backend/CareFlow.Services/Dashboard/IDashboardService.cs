
using CareFlow.Contracts.Responses.Dashboard;

namespace CareFlow.Services.Dashboard;

public interface IDashboardService
{
    Task<AdminDashboardResponse> GetAdminDashboardAsync(
        CancellationToken cancellationToken = default);

    Task<DoctorDashboardResponse?> GetDoctorDashboardAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<ReceptionistDashboardResponse> GetReceptionistDashboardAsync(
        CancellationToken cancellationToken = default);

    Task<List<MonthlyAppointmentsResponse>> GetAppointmentsChartAsync(
        int year,
        CancellationToken cancellationToken = default);

    Task<List<AppointmentStatusStatisticsResponse>> GetAppointmentStatusesAsync(
        CancellationToken cancellationToken = default);

    Task<List<SpecializationStatisticsResponse>> GetSpecializationsAsync(
        CancellationToken cancellationToken = default);
}
