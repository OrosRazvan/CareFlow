
namespace CareFlow.Contracts.Responses.Dashboard;

public class DoctorDashboardResponse
{
    public Guid DoctorId { get; set; }

    public string DoctorName { get; set; } = string.Empty;

    public int TodayAppointments { get; set; }

    public int UpcomingAppointments { get; set; }

    public int ConfirmedAppointments { get; set; }

    public int CompletedAppointments { get; set; }

    public int TotalPatients { get; set; }

    public int TotalMedicalRecords { get; set; }

    public int TotalPrescriptions { get; set; }
}
