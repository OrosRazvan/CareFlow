
namespace CareFlow.Contracts.Responses.MedicalRecords;

public class MedicalRecordResponse
{
    public Guid Id { get; set; }

    public Guid PatientId { get; set; }

    public string PatientName { get; set; } = string.Empty;

    public Guid DoctorId { get; set; }

    public string DoctorName { get; set; } = string.Empty;

    public Guid? AppointmentId { get; set; }

    public DateTime ConsultationDate { get; set; }

    public string Symptoms { get; set; } = string.Empty;

    public string Diagnosis { get; set; } = string.Empty;

    public string? Treatment { get; set; }

    public string? Notes { get; set; }

    public string? Recommendations { get; set; }

    public int PrescriptionsCount { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }
}
