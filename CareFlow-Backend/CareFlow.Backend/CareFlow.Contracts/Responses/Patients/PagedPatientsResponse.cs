
namespace CareFlow.Contracts.Responses.Patients;

public class PagedPatientsResponse
{
    public List<PatientResponse> Items { get; set; } = [];

    public int TotalCount { get; set; }

    public int Page { get; set; }

    public int PageSize { get; set; }

    public int TotalPages { get; set; }
}
