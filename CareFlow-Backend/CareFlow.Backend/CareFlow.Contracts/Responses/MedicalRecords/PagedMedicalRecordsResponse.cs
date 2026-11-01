
namespace CareFlow.Contracts.Responses.MedicalRecords;

public class PagedMedicalRecordsResponse
{
    public List<MedicalRecordResponse> Items { get; set; } = [];

    public int TotalCount { get; set; }

    public int Page { get; set; }

    public int PageSize { get; set; }

    public int TotalPages { get; set; }
}
