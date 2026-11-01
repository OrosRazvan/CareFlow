
namespace CareFlow.Contracts.Responses.Users;

public class PagedUsersResponse
{
    public List<UserDetailsResponse> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}
