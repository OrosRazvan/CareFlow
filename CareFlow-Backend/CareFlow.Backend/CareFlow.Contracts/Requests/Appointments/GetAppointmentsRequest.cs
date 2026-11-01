
using System.ComponentModel.DataAnnotations;
using CareFlow.Data.Database.Enums;

namespace CareFlow.Contracts.Requests.Appointments;

public class GetAppointmentsRequest
{
    public Guid? PatientId { get; set; }

    public Guid? DoctorId { get; set; }

    public AppointmentStatus? Status { get; set; }

    public DateTime? From { get; set; }

    public DateTime? To { get; set; }

    [StringLength(100)]
    public string? Search { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}
