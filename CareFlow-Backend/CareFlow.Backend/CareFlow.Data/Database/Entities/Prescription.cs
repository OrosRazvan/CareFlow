
namespace CareFlow.Data.Database.Entities;

public class Prescription
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid MedicalRecordId { get; set; }

    public string MedicationName { get; set; } = string.Empty;

    public string Dosage { get; set; } = string.Empty;

    public string Frequency { get; set; } = string.Empty;

    public int? DurationDays { get; set; }

    public string? Instructions { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties

    public MedicalRecord MedicalRecord { get; set; } = null!;
}
