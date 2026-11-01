
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Auth;

public class RefreshTokenRequest
{
    [Required]
    public string RefreshToken { get; set; } = string.Empty;
}
