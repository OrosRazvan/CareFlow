
using CareFlow.Contracts.Requests.Appointments;
using CareFlow.Contracts.Responses.Appointments;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using CareFlow.Data.Database.Enums;
using CareFlow.Services.Database;
using Microsoft.EntityFrameworkCore;
using MySqlConnector;

namespace CareFlow.Services.Appointments;

public class AppointmentService : IAppointmentService
{
    private readonly CareFlowDbContext _context;
    private readonly StoredProcedureExecutor _procedures;

    public AppointmentService(
        CareFlowDbContext context,
        StoredProcedureExecutor procedures)
    {
        _context = context;
        _procedures = procedures;
    }

    public async Task<PagedAppointmentsResponse> GetAllAsync(
        GetAppointmentsRequest request,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        ValidateFilters(request);

        var query = _context.Appointments
            .AsNoTracking()
            .AsQueryable();

        if (currentDoctorId.HasValue)
        {
            query = query.Where(x =>
                x.DoctorId == currentDoctorId.Value);
        }

        if (request.PatientId.HasValue)
        {
            query = query.Where(x =>
                x.PatientId == request.PatientId.Value);
        }

        if (request.DoctorId.HasValue)
        {
            query = query.Where(x =>
                x.DoctorId == request.DoctorId.Value);
        }

        if (request.Status.HasValue)
        {
            query = query.Where(x =>
                x.Status == request.Status.Value);
        }

        if (request.From.HasValue)
        {
            query = query.Where(x =>
                x.StartTime >= request.From.Value);
        }

        if (request.To.HasValue)
        {
            query = query.Where(x =>
                x.StartTime <= request.To.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim();

            query = query.Where(x =>
                x.Reason.Contains(search) ||
                x.Patient.FirstName.Contains(search) ||
                x.Patient.LastName.Contains(search) ||
                x.Doctor.FirstName.Contains(search) ||
                x.Doctor.LastName.Contains(search));
        }

        var totalCount = await query.CountAsync(
            cancellationToken);

        var totalPages = (int)Math.Ceiling(
            totalCount / (double)request.PageSize);

        var skip = ((long)request.Page - 1) * request.PageSize;

        if (skip > int.MaxValue)
        {
            return new PagedAppointmentsResponse
            {
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize,
                TotalPages = totalPages
            };
        }

        var items = await ProjectAppointments(query)
            .OrderByDescending(x => x.StartTime)
            .ThenBy(x => x.Id)
            .Skip((int)skip)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedAppointmentsResponse
        {
            Items = items,
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize,
            TotalPages = totalPages
        };
    }

    public async Task<AppointmentResponse?> GetByIdAsync(
        Guid id,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Appointments
            .AsNoTracking()
            .Where(x => x.Id == id);

        if (currentDoctorId.HasValue)
        {
            query = query.Where(x =>
                x.DoctorId == currentDoctorId.Value);
        }

        return await ProjectAppointments(query)
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<AppointmentResponse> CreateAsync(
        CreateAppointmentRequest request,
        CancellationToken cancellationToken = default)
    {
        ValidateAppointmentTimes(
            request.StartTime,
            request.EndTime,
            true);

        ValidateReason(request.Reason);

        await ValidateReferencesAsync(
            request.PatientId,
            request.DoctorId,
            cancellationToken);

        await ValidateAvailabilityAsync(
            request.PatientId,
            request.DoctorId,
            request.StartTime,
            request.EndTime,
            null,
            cancellationToken);

        var appointmentId = Guid.NewGuid();

        try
        {
            await _procedures.ExecuteAsync(
                "sp_CreateAppointment",
                cancellationToken,
                ("p_AppointmentId", appointmentId.ToString()),
                ("p_PatientId", request.PatientId.ToString()),
                ("p_DoctorId", request.DoctorId.ToString()),
                ("p_StartTime", request.StartTime),
                ("p_EndTime", request.EndTime),
                ("p_Reason", request.Reason.Trim()),
                ("p_Notes", NormalizeOptional(request.Notes)));
        }
        catch (MySqlException ex) when (
            ex.Number == 1644 ||
            ex.Number == 1062)
        {
            throw new InvalidOperationException(
                ex.Message,
                ex);
        }

        return (await GetByIdAsync(
            appointmentId,
            null,
            cancellationToken))!;
    }

    public async Task<AppointmentResponse?> UpdateAsync(
        Guid id,
        UpdateAppointmentRequest request,
        CancellationToken cancellationToken = default)
    {
        var appointment = await _context.Appointments
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (appointment is null)
        {
            return null;
        }

        if (appointment.Status != AppointmentStatus.Scheduled &&
            appointment.Status != AppointmentStatus.Confirmed)
        {
            throw new InvalidOperationException(
                "Only scheduled or confirmed appointments can be updated.");
        }

        ValidateAppointmentTimes(
            request.StartTime,
            request.EndTime,
            true);

        ValidateReason(request.Reason);

        await ValidateReferencesAsync(
            request.PatientId,
            request.DoctorId,
            cancellationToken);

        await ValidateAvailabilityAsync(
            request.PatientId,
            request.DoctorId,
            request.StartTime,
            request.EndTime,
            id,
            cancellationToken);

        appointment.PatientId = request.PatientId;
        appointment.DoctorId = request.DoctorId;
        appointment.StartTime = request.StartTime;
        appointment.EndTime = request.EndTime;
        appointment.Reason = request.Reason.Trim();
        appointment.Notes = NormalizeOptional(request.Notes);
        appointment.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(
            id,
            null,
            cancellationToken);
    }

    public async Task<AppointmentResponse?> UpdateStatusAsync(
        Guid id,
        UpdateAppointmentStatusRequest request,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        if (!request.Status.HasValue ||
            !Enum.IsDefined(request.Status.Value))
        {
            throw new ArgumentException(
                "Invalid appointment status.");
        }

        var query = _context.Appointments
            .AsNoTracking()
            .Where(x => x.Id == id);

        if (currentDoctorId.HasValue)
        {
            query = query.Where(x =>
                x.DoctorId == currentDoctorId.Value);
        }

        var appointment = await query
            .FirstOrDefaultAsync(cancellationToken);

        if (appointment is null)
        {
            return null;
        }

        var newStatus = request.Status.Value;

        if (appointment.Status == newStatus)
        {
            return await GetByIdAsync(
                id,
                currentDoctorId,
                cancellationToken);
        }

        if (!IsValidStatusTransition(
                appointment.Status,
                newStatus))
        {
            throw new InvalidOperationException(
                "Invalid appointment status transition.");
        }

        if ((newStatus == AppointmentStatus.Completed ||
             newStatus == AppointmentStatus.NoShow) &&
            appointment.StartTime > DateTime.UtcNow)
        {
            throw new InvalidOperationException(
                "A future appointment cannot be completed or marked as no-show.");
        }

        try
        {
            await _procedures.ExecuteAsync(
                "sp_UpdateAppointmentStatus",
                cancellationToken,
                ("p_AppointmentId", id.ToString()),
                ("p_NewStatus", (int)newStatus));
        }
        catch (MySqlException ex) when (
            ex.Number == 1644 ||
            ex.Number == 1062)
        {
            throw new InvalidOperationException(
                ex.Message,
                ex);
        }

        return await GetByIdAsync(
            id,
            currentDoctorId,
            cancellationToken);
    }

    public async Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var appointment = await _context.Appointments
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (appointment is null)
        {
            return false;
        }

        var hasMedicalRecord = await _context.MedicalRecords
            .AnyAsync(
                x => x.AppointmentId == id,
                cancellationToken);

        if (hasMedicalRecord)
        {
            throw new InvalidOperationException(
                "Cannot delete an appointment with a medical record.");
        }

        if (appointment.Status == AppointmentStatus.Completed)
        {
            throw new InvalidOperationException(
                "Completed appointments cannot be deleted.");
        }

        _context.Appointments.Remove(appointment);

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    public async Task<Guid?> GetDoctorIdByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Doctors
            .AsNoTracking()
            .Where(x =>
                x.UserId == userId &&
                x.IsActive)
            .Select(x => (Guid?)x.Id)
            .FirstOrDefaultAsync(cancellationToken);
    }

    private async Task ValidateReferencesAsync(
        Guid patientId,
        Guid doctorId,
        CancellationToken cancellationToken)
    {
        var patientExists = await _context.Patients
            .AnyAsync(
                x => x.Id == patientId &&
                     x.IsActive,
                cancellationToken);

        if (!patientExists)
        {
            throw new ArgumentException(
                "Patient does not exist or is inactive.");
        }

        var doctorExists = await _context.Doctors
            .AnyAsync(
                x => x.Id == doctorId &&
                     x.IsActive &&
                     x.Specialization.IsActive,
                cancellationToken);

        if (!doctorExists)
        {
            throw new ArgumentException(
                "Doctor does not exist, is inactive or has an inactive specialization.");
        }
    }

    private async Task ValidateAvailabilityAsync(
        Guid patientId,
        Guid doctorId,
        DateTime startTime,
        DateTime endTime,
        Guid? excludedAppointmentId,
        CancellationToken cancellationToken)
    {
        var conflictExists = await _context.Appointments
            .AnyAsync(
                x =>
                    (!excludedAppointmentId.HasValue ||
                     x.Id != excludedAppointmentId.Value) &&
                    (x.Status == AppointmentStatus.Scheduled ||
                     x.Status == AppointmentStatus.Confirmed) &&
                    (x.DoctorId == doctorId ||
                     x.PatientId == patientId) &&
                    x.StartTime < endTime &&
                    x.EndTime > startTime,
                cancellationToken);

        if (conflictExists)
        {
            throw new InvalidOperationException(
                "The doctor or patient already has an overlapping appointment.");
        }
    }

    private static void ValidateAppointmentTimes(
        DateTime startTime,
        DateTime endTime,
        bool requireFuture)
    {
        if (startTime == default || endTime == default)
        {
            throw new ArgumentException(
                "Start time and end time are required.");
        }

        if (startTime.Kind != DateTimeKind.Utc ||
            endTime.Kind != DateTimeKind.Utc)
        {
            throw new ArgumentException(
                "Appointment times must be provided in UTC.");
        }

        if (startTime >= endTime)
        {
            throw new ArgumentException(
                "End time must be later than start time.");
        }

        if (requireFuture &&
            startTime <= DateTime.UtcNow)
        {
            throw new ArgumentException(
                "Appointment start time must be in the future.");
        }
    }

    private static void ValidateReason(string reason)
    {
        if (string.IsNullOrWhiteSpace(reason) ||
            reason.Trim().Length < 3)
        {
            throw new ArgumentException(
                "Appointment reason must contain at least 3 characters.");
        }
    }

    private static void ValidateFilters(
        GetAppointmentsRequest request)
    {
        if (request.Status.HasValue &&
            !Enum.IsDefined(request.Status.Value))
        {
            throw new ArgumentException(
                "Invalid appointment status filter.");
        }

        if (request.From.HasValue &&
            request.To.HasValue &&
            request.From.Value > request.To.Value)
        {
            throw new ArgumentException(
                "From must be earlier than or equal to To.");
        }
    }

    private static bool IsValidStatusTransition(
        AppointmentStatus current,
        AppointmentStatus next)
    {
        return current switch
        {
            AppointmentStatus.Scheduled =>
                next is AppointmentStatus.Confirmed
                    or AppointmentStatus.Cancelled
                    or AppointmentStatus.NoShow,

            AppointmentStatus.Confirmed =>
                next is AppointmentStatus.Completed
                    or AppointmentStatus.Cancelled
                    or AppointmentStatus.NoShow,

            _ => false
        };
    }

    private static IQueryable<AppointmentResponse> ProjectAppointments(
        IQueryable<Appointment> query)
    {
        return query.Select(x => new AppointmentResponse
        {
            Id = x.Id,
            PatientId = x.PatientId,
            PatientName =
                x.Patient.FirstName + " " +
                x.Patient.LastName,
            DoctorId = x.DoctorId,
            DoctorName =
                x.Doctor.FirstName + " " +
                x.Doctor.LastName,
            SpecializationName =
                x.Doctor.Specialization.Name,
            StartTime = x.StartTime,
            EndTime = x.EndTime,
            Status = x.Status,
            Reason = x.Reason,
            Notes = x.Notes,
            HasMedicalRecord = x.MedicalRecord != null,
            CreatedAt = x.CreatedAt,
            UpdatedAt = x.UpdatedAt
        });
    }

    private static string? NormalizeOptional(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? null
            : value.Trim();
    }
}
