
namespace CareFlow.Contracts.Responses.Doctors;

public class PagedDoctorsResponse
{
    public List<DoctorResponse> Items { get; set; } = [];

    public int TotalCount { get; set; }

    public int Page { get; set; }

    public int PageSize { get; set; }

    public int TotalPages { get; set; }
}
