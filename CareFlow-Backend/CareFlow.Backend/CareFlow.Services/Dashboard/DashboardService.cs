
using System.Globalization;
using CareFlow.Contracts.Responses.Dashboard;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Enums;
using Microsoft.EntityFrameworkCore;

namespace CareFlow.Services.Dashboard;

public class DashboardService : IDashboardService
{
    private readonly CareFlowDbContext _context;

    public DashboardService(CareFlowDbContext context)
    {
        _context = context;
    }

    public async Task<AdminDashboardResponse> GetAdminDashboardAsync(
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var (todayStart, tomorrowStart) = GetTodayUtcRange();

        return new AdminDashboardResponse
        {
            TotalUsers = await _context.Users
                .CountAsync(cancellationToken),

            ActiveUsers = await _context.Users
                .CountAsync(x => x.IsActive, cancellationToken),

            TotalPatients = await _context.Patients
                .CountAsync(cancellationToken),

            ActivePatients = await _context.Patients
                .CountAsync(x => x.IsActive, cancellationToken),

            TotalDoctors = await _context.Doctors
                .CountAsync(cancellationToken),

            ActiveDoctors = await _context.Doctors
                .CountAsync(x => x.IsActive, cancellationToken),

            TotalSpecializations = await _context.Specializations
                .CountAsync(cancellationToken),

            TotalAppointments = await _context.Appointments
                .CountAsync(cancellationToken),

            TodayAppointments = await _context.Appointments
                .CountAsync(
                    x => x.StartTime >= todayStart &&
                         x.StartTime < tomorrowStart,
                    cancellationToken),

            UpcomingAppointments = await _context.Appointments
                .CountAsync(
                    x => x.StartTime > now &&
                         (x.Status == AppointmentStatus.Scheduled ||
                          x.Status == AppointmentStatus.Confirmed),
                    cancellationToken),

            CompletedAppointments = await _context.Appointments
                .CountAsync(
                    x => x.Status == AppointmentStatus.Completed,
                    cancellationToken),

            CancelledAppointments = await _context.Appointments
                .CountAsync(
                    x => x.Status == AppointmentStatus.Cancelled,
                    cancellationToken),

            TotalMedicalRecords = await _context.MedicalRecords
                .CountAsync(cancellationToken),

            TotalPrescriptions = await _context.Prescriptions
                .CountAsync(cancellationToken)
        };
    }

    public async Task<DoctorDashboardResponse?> GetDoctorDashboardAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var doctor = await _context.Doctors
            .AsNoTracking()
            .Where(x =>
                x.UserId == userId &&
                x.IsActive &&
                x.Specialization.IsActive &&
                x.User != null &&
                x.User.IsActive &&
                x.User.Role == UserRole.Doctor)
            .Select(x => new
            {
                x.Id,
                x.FirstName,
                x.LastName
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (doctor is null)
        {
            return null;
        }

        var now = DateTime.UtcNow;
        var (todayStart, tomorrowStart) = GetTodayUtcRange();

        return new DoctorDashboardResponse
        {
            DoctorId = doctor.Id,
            DoctorName = $"{doctor.FirstName} {doctor.LastName}",

            TodayAppointments = await _context.Appointments
                .CountAsync(
                    x => x.DoctorId == doctor.Id &&
                         x.StartTime >= todayStart &&
                         x.StartTime < tomorrowStart,
                    cancellationToken),

            UpcomingAppointments = await _context.Appointments
                .CountAsync(
                    x => x.DoctorId == doctor.Id &&
                         x.StartTime > now &&
                         (x.Status == AppointmentStatus.Scheduled ||
                          x.Status == AppointmentStatus.Confirmed),
                    cancellationToken),

            ConfirmedAppointments = await _context.Appointments
                .CountAsync(
                    x => x.DoctorId == doctor.Id &&
                         x.Status == AppointmentStatus.Confirmed,
                    cancellationToken),

            CompletedAppointments = await _context.Appointments
                .CountAsync(
                    x => x.DoctorId == doctor.Id &&
                         x.Status == AppointmentStatus.Completed,
                    cancellationToken),

            TotalPatients = await _context.MedicalRecords
                .Where(x => x.DoctorId == doctor.Id)
                .Select(x => x.PatientId)
                .Distinct()
                .CountAsync(cancellationToken),

            TotalMedicalRecords = await _context.MedicalRecords
                .CountAsync(
                    x => x.DoctorId == doctor.Id,
                    cancellationToken),

            TotalPrescriptions = await _context.Prescriptions
                .CountAsync(
                    x => x.MedicalRecord.DoctorId == doctor.Id,
                    cancellationToken)
        };
    }

    public async Task<ReceptionistDashboardResponse> GetReceptionistDashboardAsync(
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var (todayStart, tomorrowStart) = GetTodayUtcRange();

        return new ReceptionistDashboardResponse
        {
            TodayAppointments = await _context.Appointments
                .CountAsync(
                    x => x.StartTime >= todayStart &&
                         x.StartTime < tomorrowStart,
                    cancellationToken),

            UpcomingAppointments = await _context.Appointments
                .CountAsync(
                    x => x.StartTime > now &&
                         (x.Status == AppointmentStatus.Scheduled ||
                          x.Status == AppointmentStatus.Confirmed),
                    cancellationToken),

            ScheduledAppointments = await _context.Appointments
                .CountAsync(
                    x => x.Status == AppointmentStatus.Scheduled,
                    cancellationToken),

            ConfirmedAppointments = await _context.Appointments
                .CountAsync(
                    x => x.Status == AppointmentStatus.Confirmed,
                    cancellationToken),

            CompletedAppointments = await _context.Appointments
                .CountAsync(
                    x => x.Status == AppointmentStatus.Completed,
                    cancellationToken),

            CancelledAppointments = await _context.Appointments
                .CountAsync(
                    x => x.Status == AppointmentStatus.Cancelled,
                    cancellationToken),

            ActivePatients = await _context.Patients
                .CountAsync(
                    x => x.IsActive,
                    cancellationToken),

            ActiveDoctors = await _context.Doctors
                .CountAsync(
                    x => x.IsActive,
                    cancellationToken)
        };
    }

    public async Task<List<MonthlyAppointmentsResponse>> GetAppointmentsChartAsync(
        int year,
        CancellationToken cancellationToken = default)
    {
        if (year < 2000 || year > 2100)
        {
            throw new ArgumentException(
                "Year must be between 2000 and 2100.");
        }

        var timezone = GetRomaniaTimeZone();
        var localStart = new DateTime(year, 1, 1);
        var localEnd = localStart.AddYears(1);

        var startUtc = TimeZoneInfo.ConvertTimeToUtc(
            localStart,
            timezone);

        var endUtc = TimeZoneInfo.ConvertTimeToUtc(
            localEnd,
            timezone);

        var appointments = await _context.Appointments
            .AsNoTracking()
            .Where(x =>
                x.StartTime >= startUtc &&
                x.StartTime < endUtc)
            .Select(x => new
            {
                x.StartTime,
                x.Status
            })
            .ToListAsync(cancellationToken);

        var grouped = appointments
            .GroupBy(x =>
                TimeZoneInfo.ConvertTimeFromUtc(
                    DateTime.SpecifyKind(
                        x.StartTime,
                        DateTimeKind.Utc),
                    timezone).Month)
            .ToDictionary(
                x => x.Key,
                x => new
                {
                    Total = x.Count(),
                    Completed = x.Count(a =>
                        a.Status == AppointmentStatus.Completed),
                    Cancelled = x.Count(a =>
                        a.Status == AppointmentStatus.Cancelled)
                });

        var result = new List<MonthlyAppointmentsResponse>();

        for (var month = 1; month <= 12; month++)
        {
            grouped.TryGetValue(month, out var statistics);

            result.Add(new MonthlyAppointmentsResponse
            {
                Year = year,
                Month = month,
                MonthName = CultureInfo.InvariantCulture
                    .DateTimeFormat.GetMonthName(month),
                TotalAppointments = statistics?.Total ?? 0,
                CompletedAppointments = statistics?.Completed ?? 0,
                CancelledAppointments = statistics?.Cancelled ?? 0
            });
        }

        return result;
    }

    public async Task<List<AppointmentStatusStatisticsResponse>> GetAppointmentStatusesAsync(
        CancellationToken cancellationToken = default)
    {
        var grouped = await _context.Appointments
            .AsNoTracking()
            .GroupBy(x => x.Status)
            .Select(x => new
            {
                Status = x.Key,
                Count = x.Count()
            })
            .ToListAsync(cancellationToken);

        var total = grouped.Sum(x => x.Count);

        return Enum.GetValues<AppointmentStatus>()
            .Select(status =>
            {
                var count = grouped
                    .FirstOrDefault(x => x.Status == status)
                    ?.Count ?? 0;

                return new AppointmentStatusStatisticsResponse
                {
                    Status = status,
                    StatusName = status.ToString(),
                    Count = count,
                    Percentage = total == 0
                        ? 0
                        : Math.Round(
                            count * 100.0 / total,
                            2)
                };
            })
            .ToList();
    }

    public async Task<List<SpecializationStatisticsResponse>> GetSpecializationsAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.Specializations
            .AsNoTracking()
            .Select(x => new SpecializationStatisticsResponse
            {
                SpecializationId = x.Id,
                SpecializationName = x.Name,
                DoctorsCount = x.Doctors.Count(),
                ActiveDoctorsCount = x.Doctors.Count(d =>
                    d.IsActive),
                AppointmentsCount = x.Doctors
                    .SelectMany(d => d.Appointments)
                    .Count()
            })
            .OrderByDescending(x => x.DoctorsCount)
            .ThenBy(x => x.SpecializationName)
            .ToListAsync(cancellationToken);
    }

    private static (DateTime Start, DateTime End) GetTodayUtcRange()
    {
        var timezone = GetRomaniaTimeZone();

        var localNow = TimeZoneInfo.ConvertTimeFromUtc(
            DateTime.UtcNow,
            timezone);

        var localToday = localNow.Date;

        var startUtc = TimeZoneInfo.ConvertTimeToUtc(
            localToday,
            timezone);

        var endUtc = TimeZoneInfo.ConvertTimeToUtc(
            localToday.AddDays(1),
            timezone);

        return (startUtc, endUtc);
    }

    private static TimeZoneInfo GetRomaniaTimeZone()
    {
        return TimeZoneInfo.FindSystemTimeZoneById(
            "Europe/Bucharest");
    }
}
