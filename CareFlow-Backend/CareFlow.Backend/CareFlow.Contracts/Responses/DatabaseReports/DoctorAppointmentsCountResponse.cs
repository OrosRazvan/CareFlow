
namespace CareFlow.Contracts.Responses.DatabaseReports;

public class DoctorAppointmentsCountResponse
{
    public Guid DoctorId { get; set; }

    public int AppointmentsCount { get; set; }
}
