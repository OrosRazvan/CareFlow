
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Users;

public class GetUsersRequest
{
    public string? Search { get; set; }

    [Range(1, 3)]
    public int? Role { get; set; }

    public bool? IsActive { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}
