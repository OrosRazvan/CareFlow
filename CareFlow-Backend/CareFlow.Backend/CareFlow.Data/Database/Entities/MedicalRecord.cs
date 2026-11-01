
namespace CareFlow.Data.Database.Entities;

public class MedicalRecord
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid PatientId { get; set; }

    public Guid DoctorId { get; set; }

    public Guid? AppointmentId { get; set; }

    public DateTime ConsultationDate { get; set; }
        = DateTime.UtcNow;

    public string Symptoms { get; set; } = string.Empty;

    public string Diagnosis { get; set; } = string.Empty;

    public string? Treatment { get; set; }

    public string? Notes { get; set; }

    public string? Recommendations { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }

    public Patient Patient { get; set; } = null!;

    public Doctor Doctor { get; set; } = null!;

    public Appointment? Appointment { get; set; }

    public ICollection<Prescription> Prescriptions { get; set; }
        = new List<Prescription>();
}
