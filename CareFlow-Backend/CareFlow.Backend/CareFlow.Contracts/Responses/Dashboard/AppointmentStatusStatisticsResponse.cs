
using CareFlow.Data.Database.Enums;

namespace CareFlow.Contracts.Responses.Dashboard;

public class AppointmentStatusStatisticsResponse
{
    public AppointmentStatus Status { get; set; }

    public string StatusName { get; set; } = string.Empty;

    public int Count { get; set; }

    public double Percentage { get; set; }
}
