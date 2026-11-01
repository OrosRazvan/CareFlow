
using System.ComponentModel.DataAnnotations;
using CareFlow.Data.Database.Enums;

namespace CareFlow.Contracts.Requests.Appointments;

public class UpdateAppointmentStatusRequest
{
    [Required]
    public AppointmentStatus? Status { get; set; }
}
