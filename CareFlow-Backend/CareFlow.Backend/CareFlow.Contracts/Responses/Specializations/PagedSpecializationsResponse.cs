
namespace CareFlow.Contracts.Responses.Specializations;

public class PagedSpecializationsResponse
{
    public List<SpecializationResponse> Items { get; set; } = [];

    public int TotalCount { get; set; }

    public int Page { get; set; }

    public int PageSize { get; set; }

    public int TotalPages { get; set; }
}
