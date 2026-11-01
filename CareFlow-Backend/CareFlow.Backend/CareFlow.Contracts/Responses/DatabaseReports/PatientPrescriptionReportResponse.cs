
namespace CareFlow.Contracts.Responses.DatabaseReports;

public class PatientPrescriptionReportResponse
{
    public Guid PrescriptionId { get; set; }

    public Guid MedicalRecordId { get; set; }

    public string MedicationName { get; set; } = string.Empty;

    public string Dosage { get; set; } = string.Empty;

    public string Frequency { get; set; } = string.Empty;

    public int? DurationDays { get; set; }

    public string? Instructions { get; set; }

    public DateTime ConsultationDate { get; set; }

    public string DoctorName { get; set; } = string.Empty;
}
