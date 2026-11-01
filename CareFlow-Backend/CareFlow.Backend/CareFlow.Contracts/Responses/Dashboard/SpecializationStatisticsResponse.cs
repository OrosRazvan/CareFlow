
namespace CareFlow.Contracts.Responses.Dashboard;

public class SpecializationStatisticsResponse
{
    public Guid SpecializationId { get; set; }

    public string SpecializationName { get; set; } = string.Empty;

    public int DoctorsCount { get; set; }

    public int ActiveDoctorsCount { get; set; }

    public int AppointmentsCount { get; set; }
}
