
namespace CareFlow.Contracts.Responses.Dashboard;

public class AdminDashboardResponse
{
    public int TotalUsers { get; set; }

    public int ActiveUsers { get; set; }

    public int TotalPatients { get; set; }

    public int ActivePatients { get; set; }

    public int TotalDoctors { get; set; }

    public int ActiveDoctors { get; set; }

    public int TotalSpecializations { get; set; }

    public int TotalAppointments { get; set; }

    public int TodayAppointments { get; set; }

    public int UpcomingAppointments { get; set; }

    public int CompletedAppointments { get; set; }

    public int CancelledAppointments { get; set; }

    public int TotalMedicalRecords { get; set; }

    public int TotalPrescriptions { get; set; }
}
