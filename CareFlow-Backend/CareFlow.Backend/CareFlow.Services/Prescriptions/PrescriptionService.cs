
using CareFlow.Contracts.Requests.Prescriptions;
using CareFlow.Contracts.Responses.Prescriptions;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using CareFlow.Data.Database.Enums;
using Microsoft.EntityFrameworkCore;

namespace CareFlow.Services.Prescriptions;

public class PrescriptionService : IPrescriptionService
{
    private readonly CareFlowDbContext _context;

    public PrescriptionService(CareFlowDbContext context)
    {
        _context = context;
    }

    public async Task<PagedPrescriptionsResponse> GetAllAsync(
        GetPrescriptionsRequest request,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Prescriptions
            .AsNoTracking()
            .AsQueryable();

        if (currentDoctorId.HasValue)
        {
            query = query.Where(x =>
                x.MedicalRecord.DoctorId == currentDoctorId.Value);
        }

        if (request.MedicalRecordId.HasValue)
        {
            query = query.Where(x =>
                x.MedicalRecordId == request.MedicalRecordId.Value);
        }

        if (request.PatientId.HasValue)
        {
            query = query.Where(x =>
                x.MedicalRecord.PatientId == request.PatientId.Value);
        }

        if (request.DoctorId.HasValue)
        {
            query = query.Where(x =>
                x.MedicalRecord.DoctorId == request.DoctorId.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim();

            query = query.Where(x =>
                x.MedicationName.Contains(search) ||
                x.Dosage.Contains(search) ||
                x.Frequency.Contains(search) ||
                x.MedicalRecord.Diagnosis.Contains(search) ||
                x.MedicalRecord.Patient.FirstName.Contains(search) ||
                x.MedicalRecord.Patient.LastName.Contains(search));
        }

        var totalCount = await query.CountAsync(
            cancellationToken);

        var totalPages = (int)Math.Ceiling(
            totalCount / (double)request.PageSize);

        var skip = ((long)request.Page - 1) * request.PageSize;

        if (skip > int.MaxValue)
        {
            return new PagedPrescriptionsResponse
            {
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize,
                TotalPages = totalPages
            };
        }

        var items = await ProjectPrescriptions(query)
            .OrderByDescending(x => x.CreatedAt)
            .ThenBy(x => x.Id)
            .Skip((int)skip)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedPrescriptionsResponse
        {
            Items = items,
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize,
            TotalPages = totalPages
        };
    }

    public async Task<PrescriptionResponse?> GetByIdAsync(
        Guid id,
        Guid? currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Prescriptions
            .AsNoTracking()
            .Where(x => x.Id == id);

        if (currentDoctorId.HasValue)
        {
            query = query.Where(x =>
                x.MedicalRecord.DoctorId == currentDoctorId.Value);
        }

        return await ProjectPrescriptions(query)
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<PrescriptionResponse> CreateAsync(
        CreatePrescriptionRequest request,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        ValidatePrescription(
            request.MedicationName,
            request.Dosage,
            request.Frequency,
            request.DurationDays);

        if (request.MedicalRecordId == Guid.Empty)
        {
            throw new ArgumentException(
                "Medical record ID is required.");
        }

        var medicalRecord = await _context.MedicalRecords
            .AsNoTracking()
            .FirstOrDefaultAsync(
                x => x.Id == request.MedicalRecordId &&
                     x.DoctorId == currentDoctorId,
                cancellationToken);

        if (medicalRecord is null)
        {
            throw new ArgumentException(
                "Medical record not found or does not belong to the current doctor.");
        }

        var prescription = new Prescription
        {
            Id = Guid.NewGuid(),
            MedicalRecordId = medicalRecord.Id,
            MedicationName = request.MedicationName.Trim(),
            Dosage = request.Dosage.Trim(),
            Frequency = request.Frequency.Trim(),
            DurationDays = request.DurationDays,
            Instructions = NormalizeOptional(request.Instructions),
            CreatedAt = DateTime.UtcNow
        };

        _context.Prescriptions.Add(prescription);

        await _context.SaveChangesAsync(cancellationToken);

        return (await GetByIdAsync(
            prescription.Id,
            currentDoctorId,
            cancellationToken))!;
    }

    public async Task<PrescriptionResponse?> UpdateAsync(
        Guid id,
        UpdatePrescriptionRequest request,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        var prescription = await _context.Prescriptions
            .Include(x => x.MedicalRecord)
            .FirstOrDefaultAsync(
                x => x.Id == id &&
                     x.MedicalRecord.DoctorId == currentDoctorId,
                cancellationToken);

        if (prescription is null)
        {
            return null;
        }

        ValidatePrescription(
            request.MedicationName,
            request.Dosage,
            request.Frequency,
            request.DurationDays);

        prescription.MedicationName = request.MedicationName.Trim();
        prescription.Dosage = request.Dosage.Trim();
        prescription.Frequency = request.Frequency.Trim();
        prescription.DurationDays = request.DurationDays;
        prescription.Instructions = NormalizeOptional(
            request.Instructions);

        await _context.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(
            id,
            currentDoctorId,
            cancellationToken);
    }

    public async Task<bool> DeleteAsync(
        Guid id,
        Guid currentDoctorId,
        CancellationToken cancellationToken = default)
    {
        var prescription = await _context.Prescriptions
            .FirstOrDefaultAsync(
                x => x.Id == id &&
                     x.MedicalRecord.DoctorId == currentDoctorId,
                cancellationToken);

        if (prescription is null)
        {
            return false;
        }

        _context.Prescriptions.Remove(prescription);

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
                x.Specialization.IsActive &&
                x.User != null &&
                x.User.IsActive &&
                x.User.Role == UserRole.Doctor)
            .Select(x => (Guid?)x.Id)
            .FirstOrDefaultAsync(cancellationToken);
    }

    private static void ValidatePrescription(
        string medicationName,
        string dosage,
        string frequency,
        int? durationDays)
    {
        if (string.IsNullOrWhiteSpace(medicationName) ||
            medicationName.Trim().Length < 2)
        {
            throw new ArgumentException(
                "Medication name must contain at least 2 characters.");
        }

        if (string.IsNullOrWhiteSpace(dosage))
        {
            throw new ArgumentException(
                "Dosage is required.");
        }

        if (string.IsNullOrWhiteSpace(frequency))
        {
            throw new ArgumentException(
                "Frequency is required.");
        }

        if (durationDays.HasValue &&
            (durationDays.Value < 1 ||
             durationDays.Value > 3650))
        {
            throw new ArgumentException(
                "Duration must be between 1 and 3650 days.");
        }
    }

    private static IQueryable<PrescriptionResponse> ProjectPrescriptions(
        IQueryable<Prescription> query)
    {
        return query.Select(x => new PrescriptionResponse
        {
            Id = x.Id,
            MedicalRecordId = x.MedicalRecordId,
            PatientId = x.MedicalRecord.PatientId,
            PatientName =
                x.MedicalRecord.Patient.FirstName + " " +
                x.MedicalRecord.Patient.LastName,
            DoctorId = x.MedicalRecord.DoctorId,
            DoctorName =
                x.MedicalRecord.Doctor.FirstName + " " +
                x.MedicalRecord.Doctor.LastName,
            ConsultationDate = x.MedicalRecord.ConsultationDate,
            Diagnosis = x.MedicalRecord.Diagnosis,
            MedicationName = x.MedicationName,
            Dosage = x.Dosage,
            Frequency = x.Frequency,
            DurationDays = x.DurationDays,
            Instructions = x.Instructions,
            CreatedAt = x.CreatedAt
        });
    }

    private static string? NormalizeOptional(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? null
            : value.Trim();
    }
}
