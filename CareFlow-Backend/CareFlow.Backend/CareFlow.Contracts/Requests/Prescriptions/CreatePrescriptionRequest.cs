
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Prescriptions;

public class CreatePrescriptionRequest
{
    [Required]
    public Guid MedicalRecordId { get; set; }

    [Required]
    [StringLength(200, MinimumLength = 2)]
    public string MedicationName { get; set; } = string.Empty;

    [Required]
    [StringLength(200, MinimumLength = 1)]
    public string Dosage { get; set; } = string.Empty;

    [Required]
    [StringLength(200, MinimumLength = 1)]
    public string Frequency { get; set; } = string.Empty;

    [Range(1, 3650)]
    public int? DurationDays { get; set; }

    [StringLength(2000)]
    public string? Instructions { get; set; }
}
