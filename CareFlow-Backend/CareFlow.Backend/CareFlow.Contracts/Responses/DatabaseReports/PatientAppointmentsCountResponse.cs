
namespace CareFlow.Contracts.Responses.DatabaseReports;

public class PatientAppointmentsCountResponse
{
    public Guid PatientId { get; set; }

    public int AppointmentsCount { get; set; }
}
