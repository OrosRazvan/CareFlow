
namespace CareFlow.Contracts.Responses.DatabaseReports;

public class PatientAgeResponse
{
    public Guid PatientId { get; set; }

    public int? Age { get; set; }
}
