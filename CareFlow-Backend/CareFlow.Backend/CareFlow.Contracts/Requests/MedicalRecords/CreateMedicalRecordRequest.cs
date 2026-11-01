
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.MedicalRecords;

public class CreateMedicalRecordRequest
{
    [Required]
    public Guid PatientId { get; set; }

    public Guid? AppointmentId { get; set; }

    [Required]
    public DateTime? ConsultationDate { get; set; }

    [Required]
    [StringLength(2000, MinimumLength = 3)]
    public string Symptoms { get; set; } = string.Empty;

    [Required]
    [StringLength(2000, MinimumLength = 3)]
    public string Diagnosis { get; set; } = string.Empty;

    [StringLength(3000)]
    public string? Treatment { get; set; }

    [StringLength(3000)]
    public string? Notes { get; set; }

    [StringLength(3000)]
    public string? Recommendations { get; set; }
}
