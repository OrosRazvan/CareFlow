
namespace CareFlow.Contracts.Responses.DatabaseReports;

public class DoctorActivityReportResponse
{
    public Guid DoctorId { get; set; }

    public int ReportYear { get; set; }

    public int ReportMonth { get; set; }

    public int TotalAppointments { get; set; }

    public int CompletedAppointments { get; set; }

    public int CancelledAppointments { get; set; }

    public int MedicalRecordsCount { get; set; }
}
