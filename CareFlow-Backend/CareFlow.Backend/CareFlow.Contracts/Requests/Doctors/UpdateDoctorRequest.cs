
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Doctors;

public class UpdateDoctorRequest
{
    public Guid? UserId { get; set; }

    [Required]
    public Guid SpecializationId { get; set; }

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string LastName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(255)]
    public string Email { get; set; } = string.Empty;

    [Phone]
    [StringLength(30)]
    public string? PhoneNumber { get; set; }

    [StringLength(100)]
    public string? LicenseNumber { get; set; }

    [StringLength(2000)]
    public string? Biography { get; set; }

    [Required]
    public bool? IsActive { get; set; }
}
