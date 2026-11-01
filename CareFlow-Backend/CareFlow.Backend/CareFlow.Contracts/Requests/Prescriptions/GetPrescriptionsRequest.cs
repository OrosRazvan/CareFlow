
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Prescriptions;

public class GetPrescriptionsRequest
{
    public Guid? MedicalRecordId { get; set; }

    public Guid? PatientId { get; set; }

    public Guid? DoctorId { get; set; }

    [StringLength(100)]
    public string? Search { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}
