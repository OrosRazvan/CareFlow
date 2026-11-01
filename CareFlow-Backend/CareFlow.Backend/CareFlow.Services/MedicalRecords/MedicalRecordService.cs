
using CareFlow.Contracts.Requests.MedicalRecords;
using CareFlow.Contracts.Responses.MedicalRecords;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using CareFlow.Data.Database.Enums;
using CareFlow.Services.Database;
using Microsoft.EntityFrameworkCore;
using MySqlConnector;

namespace CareFlow.Services.MedicalRecords;

public class MedicalRecordService : IMedicalRecordService
{
    private readonly CareFlowDbContext _context;
    private readonly StoredProcedureExecutor _procedures;

    public MedicalRecordService(
        CareFlowDbContext context,
        StoredProcedureExecutor procedures)
    {
        _context = context;
        _procedures = procedures;
    }

    public async Task<PagedMedicalRecordsResponse> GetAllAsync(
        GetMedicalRecordsRequest request,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        ValidateFilters(request);

        var query = _context.MedicalRecords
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

        if (request.From.HasValue)
        {
            query = query.Where(x =>
                x.ConsultationDate >= request.From.Value);
        }

        if (request.To.HasValue)
        {
            query = query.Where(x =>
                x.ConsultationDate <= request.To.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim();

            query = query.Where(x =>
                x.Symptoms.Contains(search) ||
                x.Diagnosis.Contains(search) ||
                x.Patient.FirstName.Contains(search) ||
                x.Patient.LastName.Contains(search));
        }

        var totalCount = await query.CountAsync(
            cancellationToken);

        var totalPages = (int)Math.Ceiling(
            totalCount / (double)request.PageSize);

        var skip = ((long)request.Page - 1) * request.PageSize;

        if (skip > int.MaxValue)
        {
            return new PagedMedicalRecordsResponse
            {
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize,
                TotalPages = totalPages
            };
        }

        var items = await ProjectRecords(query)
            .OrderByDescending(x => x.ConsultationDate)
            .ThenBy(x => x.Id)
            .Skip((int)skip)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedMedicalRecordsResponse
        {
            Items = items,
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize,
            TotalPages = totalPages
        };
    }

    public async Task<MedicalRecordResponse?> GetByIdAsync(
        Guid id,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        var query = _context.MedicalRecords
            .AsNoTracking()
            .Where(x => x.Id == id);

        if (currentDoctorId.HasValue)
        {
            query = query.Where(x =>
                x.DoctorId == currentDoctorId.Value);
        }

        return await ProjectRecords(query)
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<MedicalRecordResponse> CreateAsync(
        CreateMedicalRecordRequest request,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        ValidateMedicalRecord(
            request.ConsultationDate,
            request.Symptoms,
            request.Diagnosis);

        await ValidatePatientAndDoctorAsync(
            request.PatientId,
            currentDoctorId,
            cancellationToken);

        if (request.AppointmentId.HasValue)
        {
            await ValidateAppointmentAsync(
                request.AppointmentId.Value,
                request.PatientId,
                currentDoctorId,
                cancellationToken);
        }

        var recordId = Guid.NewGuid();

        try
        {
            await _procedures.ExecuteAsync(
                "sp_CreateMedicalRecord",
                cancellationToken,
                ("p_RecordId", recordId.ToString()),
                ("p_PatientId", request.PatientId.ToString()),
                ("p_DoctorId", currentDoctorId.ToString()),
                ("p_AppointmentId", request.AppointmentId?.ToString()),
                ("p_ConsultationDate", request.ConsultationDate!.Value),
                ("p_Symptoms", request.Symptoms.Trim()),
                ("p_Diagnosis", request.Diagnosis.Trim()),
                ("p_Treatment", NormalizeOptional(request.Treatment)),
                ("p_Notes", NormalizeOptional(request.Notes)),
                ("p_Recommendations", NormalizeOptional(request.Recommendations)));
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
            recordId,
            currentDoctorId,
            cancellationToken))!;
    }

    public async Task<MedicalRecordResponse?> UpdateAsync(
        Guid id,
        UpdateMedicalRecordRequest request,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        var record = await _context.MedicalRecords
            .FirstOrDefaultAsync(
                x => x.Id == id &&
                     x.DoctorId == currentDoctorId,
                cancellationToken);

        if (record is null)
        {
            return null;
        }

        ValidateMedicalRecord(
            request.ConsultationDate,
            request.Symptoms,
            request.Diagnosis);

        record.ConsultationDate = request.ConsultationDate!.Value;
        record.Symptoms = request.Symptoms.Trim();
        record.Diagnosis = request.Diagnosis.Trim();
        record.Treatment = NormalizeOptional(request.Treatment);
        record.Notes = NormalizeOptional(request.Notes);
        record.Recommendations = NormalizeOptional(
            request.Recommendations);
        record.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(
            id,
            currentDoctorId,
            cancellationToken);
    }

    public async Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var record = await _context.MedicalRecords
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (record is null)
        {
            return false;
        }

        var hasPrescriptions = await _context.Prescriptions
            .AnyAsync(
                x => x.MedicalRecordId == id,
                cancellationToken);

        if (hasPrescriptions)
        {
            throw new InvalidOperationException(
                "Cannot delete a medical record with prescriptions.");
        }

        _context.MedicalRecords.Remove(record);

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
                x.IsActive &&
                x.User != null &&
                x.User.IsActive)
            .Select(x => (Guid?)x.Id)
            .FirstOrDefaultAsync(cancellationToken);
    }

    private async Task ValidatePatientAndDoctorAsync(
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
                     x.Specialization.IsActive &&
                     x.User != null &&
                     x.User.IsActive &&
                     x.User.Role == UserRole.Doctor,
                cancellationToken);

        if (!doctorExists)
        {
            throw new ArgumentException(
                "Doctor is inactive or not associated with an active Doctor user.");
        }
    }

    private async Task ValidateAppointmentAsync(
        Guid appointmentId,
        Guid patientId,
        Guid doctorId,
        CancellationToken cancellationToken)
    {
        var appointment = await _context.Appointments
            .AsNoTracking()
            .FirstOrDefaultAsync(
                x => x.Id == appointmentId,
                cancellationToken);

        if (appointment is null)
        {
            throw new ArgumentException(
                "Appointment not found.");
        }

        if (appointment.PatientId != patientId ||
            appointment.DoctorId != doctorId)
        {
            throw new ArgumentException(
                "Appointment does not belong to the selected patient and doctor.");
        }

        if (appointment.Status != AppointmentStatus.Completed)
        {
            throw new InvalidOperationException(
                "A medical record can only be linked to a completed appointment.");
        }

        var alreadyExists = await _context.MedicalRecords
            .AnyAsync(
                x => x.AppointmentId == appointmentId,
                cancellationToken);

        if (alreadyExists)
        {
            throw new InvalidOperationException(
                "A medical record already exists for this appointment.");
        }
    }

    private static void ValidateMedicalRecord(
        DateTime? consultationDate,
        string symptoms,
        string diagnosis)
    {
        if (!consultationDate.HasValue ||
            consultationDate.Value == default)
        {
            throw new ArgumentException(
                "Consultation date is required.");
        }

        if (consultationDate.Value.Kind != DateTimeKind.Utc)
        {
            throw new ArgumentException(
                "Consultation date must be provided in UTC.");
        }

        if (consultationDate.Value > DateTime.UtcNow)
        {
            throw new ArgumentException(
                "Consultation date cannot be in the future.");
        }

        if (string.IsNullOrWhiteSpace(symptoms) ||
            symptoms.Trim().Length < 3)
        {
            throw new ArgumentException(
                "Symptoms must contain at least 3 characters.");
        }

        if (string.IsNullOrWhiteSpace(diagnosis) ||
            diagnosis.Trim().Length < 3)
        {
            throw new ArgumentException(
                "Diagnosis must contain at least 3 characters.");
        }
    }

    private static void ValidateFilters(
        GetMedicalRecordsRequest request)
    {
        if (request.From.HasValue &&
            request.To.HasValue &&
            request.From.Value > request.To.Value)
        {
            throw new ArgumentException(
                "From must be earlier than or equal to To.");
        }
    }

    private static IQueryable<MedicalRecordResponse> ProjectRecords(
        IQueryable<MedicalRecord> query)
    {
        return query.Select(x => new MedicalRecordResponse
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
            AppointmentId = x.AppointmentId,
            ConsultationDate = x.ConsultationDate,
            Symptoms = x.Symptoms,
            Diagnosis = x.Diagnosis,
            Treatment = x.Treatment,
            Notes = x.Notes,
            Recommendations = x.Recommendations,
            PrescriptionsCount = x.Prescriptions.Count(),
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
