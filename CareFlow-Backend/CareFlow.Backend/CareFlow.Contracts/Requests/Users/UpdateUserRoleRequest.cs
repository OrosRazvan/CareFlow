
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Users;

public class UpdateUserRoleRequest
{
    [Required]
    [Range(1, 3)]
    public int? Role { get; set; }
}
