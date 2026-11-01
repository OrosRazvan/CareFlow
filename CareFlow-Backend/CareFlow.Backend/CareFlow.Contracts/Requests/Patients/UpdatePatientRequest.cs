
using CareFlow.Data.Database.Enums;
using System.ComponentModel.DataAnnotations;
using System.Reflection;

namespace CareFlow.Contracts.Requests.Patients;

public class UpdatePatientRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string LastName { get; set; } = string.Empty;

    [Required]
    public DateOnly? DateOfBirth { get; set; }

    [Required]
    public Gender? Gender { get; set; }

    [Phone]
    [StringLength(30)]
    public string? PhoneNumber { get; set; }

    [EmailAddress]
    [StringLength(255)]
    public string? Email { get; set; }

    [StringLength(500)]
    public string? Address { get; set; }

    [StringLength(200)]
    public string? EmergencyContactName { get; set; }

    [Phone]
    [StringLength(30)]
    public string? EmergencyContactPhone { get; set; }

    [StringLength(2000)]
    public string? Allergies { get; set; }

    [StringLength(2000)]
    public string? ChronicConditions { get; set; }

    [Required]
    public bool? IsActive { get; set; }
}
