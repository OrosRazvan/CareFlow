
namespace CareFlow.Contracts.Responses.Prescriptions;

public class PrescriptionResponse
{
    public Guid Id { get; set; }

    public Guid MedicalRecordId { get; set; }

    public Guid PatientId { get; set; }

    public string PatientName { get; set; } = string.Empty;

    public Guid DoctorId { get; set; }

    public string DoctorName { get; set; } = string.Empty;

    public DateTime ConsultationDate { get; set; }

    public string Diagnosis { get; set; } = string.Empty;

    public string MedicationName { get; set; } = string.Empty;

    public string Dosage { get; set; } = string.Empty;

    public string Frequency { get; set; } = string.Empty;

    public int? DurationDays { get; set; }

    public string? Instructions { get; set; }

    public DateTime CreatedAt { get; set; }
}
