
using CareFlow.Data.Database.Enums;

namespace CareFlow.Contracts.Responses.Appointments;

public class AppointmentResponse
{
    public Guid Id { get; set; }

    public Guid PatientId { get; set; }

    public string PatientName { get; set; } = string.Empty;

    public Guid DoctorId { get; set; }

    public string DoctorName { get; set; } = string.Empty;

    public string SpecializationName { get; set; } = string.Empty;

    public DateTime StartTime { get; set; }

    public DateTime EndTime { get; set; }

    public AppointmentStatus Status { get; set; }

    public string Reason { get; set; } = string.Empty;

    public string? Notes { get; set; }

    public bool HasMedicalRecord { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }
}
