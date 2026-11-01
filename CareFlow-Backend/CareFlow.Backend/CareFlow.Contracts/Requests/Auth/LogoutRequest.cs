
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Auth;

public class LogoutRequest
{
    [Required]
    public string RefreshToken { get; set; } = string.Empty;
}
