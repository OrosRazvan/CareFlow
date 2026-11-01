
namespace CareFlow.Contracts.Responses.Dashboard;

public class ReceptionistDashboardResponse
{
    public int TodayAppointments { get; set; }

    public int UpcomingAppointments { get; set; }

    public int ScheduledAppointments { get; set; }

    public int ConfirmedAppointments { get; set; }

    public int CompletedAppointments { get; set; }

    public int CancelledAppointments { get; set; }

    public int ActivePatients { get; set; }

    public int ActiveDoctors { get; set; }
}
