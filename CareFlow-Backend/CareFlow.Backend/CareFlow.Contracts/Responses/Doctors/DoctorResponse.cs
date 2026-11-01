
namespace CareFlow.Contracts.Responses.Doctors;

public class DoctorResponse
{
    public Guid Id { get; set; }

    public Guid? UserId { get; set; }

    public Guid SpecializationId { get; set; }

    public string SpecializationName { get; set; } = string.Empty;

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string? PhoneNumber { get; set; }

    public string? LicenseNumber { get; set; }

    public string? Biography { get; set; }

    public bool IsActive { get; set; }

    public int AppointmentsCount { get; set; }

    public int MedicalRecordsCount { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }
}
