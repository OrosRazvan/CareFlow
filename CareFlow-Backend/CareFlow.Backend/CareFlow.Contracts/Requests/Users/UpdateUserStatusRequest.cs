
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Users;

public class UpdateUserStatusRequest
{
    [Required]
    public bool? IsActive { get; set; }
}
