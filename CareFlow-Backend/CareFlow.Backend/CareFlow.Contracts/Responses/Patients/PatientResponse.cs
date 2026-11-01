
using CareFlow.Data.Database.Enums;
using System.Reflection;

namespace CareFlow.Contracts.Responses.Patients;

public class PatientResponse
{
    public Guid Id { get; set; }

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public DateOnly DateOfBirth { get; set; }

    public Gender Gender { get; set; }

    public string? PhoneNumber { get; set; }

    public string? Email { get; set; }

    public string? Address { get; set; }

    public string? EmergencyContactName { get; set; }

    public string? EmergencyContactPhone { get; set; }

    public string? Allergies { get; set; }

    public string? ChronicConditions { get; set; }

    public bool IsActive { get; set; }

    public int AppointmentsCount { get; set; }

    public int MedicalRecordsCount { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }
}
