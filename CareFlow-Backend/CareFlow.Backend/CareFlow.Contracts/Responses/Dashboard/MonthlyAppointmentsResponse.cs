
namespace CareFlow.Contracts.Responses.Dashboard;

public class MonthlyAppointmentsResponse
{
    public int Year { get; set; }

    public int Month { get; set; }

    public string MonthName { get; set; } = string.Empty;

    public int TotalAppointments { get; set; }

    public int CompletedAppointments { get; set; }

    public int CancelledAppointments { get; set; }
}
