
using CareFlow.Contracts.Requests.Patients;
using CareFlow.Contracts.Responses.Patients;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using CareFlow.Data.Database.Enums;
using Microsoft.EntityFrameworkCore;

namespace CareFlow.Services.Patients;

public class PatientService : IPatientService
{
    private readonly CareFlowDbContext _context;

    public PatientService(CareFlowDbContext context)
    {
        _context = context;
    }

    public async Task<PagedPatientsResponse> GetAllAsync(
        GetPatientsRequest request,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Patients
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim();

            query = query.Where(x =>
                x.FirstName.Contains(search) ||
                x.LastName.Contains(search) ||
                (x.Email != null && x.Email.Contains(search)) ||
                (x.PhoneNumber != null &&
                 x.PhoneNumber.Contains(search)));
        }

        if (request.IsActive.HasValue)
        {
            query = query.Where(x =>
                x.IsActive == request.IsActive.Value);
        }

        var totalCount = await query.CountAsync(
            cancellationToken);

        var totalPages = (int)Math.Ceiling(
            totalCount / (double)request.PageSize);

        var skip = ((long)request.Page - 1) * request.PageSize;

        if (skip > int.MaxValue)
        {
            return new PagedPatientsResponse
            {
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize,
                TotalPages = totalPages
            };
        }

        var items = await query
            .OrderBy(x => x.LastName)
            .ThenBy(x => x.FirstName)
            .ThenBy(x => x.Id)
            .Skip((int)skip)
            .Take(request.PageSize)
            .Select(x => new PatientResponse
            {
                Id = x.Id,
                FirstName = x.FirstName,
                LastName = x.LastName,
                DateOfBirth = x.DateOfBirth,
                Gender = x.Gender,
                PhoneNumber = x.PhoneNumber,
                Email = x.Email,
                Address = x.Address,
                EmergencyContactName = x.EmergencyContactName,
                EmergencyContactPhone = x.EmergencyContactPhone,
                Allergies = x.Allergies,
                ChronicConditions = x.ChronicConditions,
                IsActive = x.IsActive,
                AppointmentsCount = x.Appointments.Count(),
                MedicalRecordsCount = x.MedicalRecords.Count(),
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt
            })
            .ToListAsync(cancellationToken);

        return new PagedPatientsResponse
        {
            Items = items,
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize,
            TotalPages = totalPages
        };
    }

    public async Task<PatientResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Patients
            .AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new PatientResponse
            {
                Id = x.Id,
                FirstName = x.FirstName,
                LastName = x.LastName,
                DateOfBirth = x.DateOfBirth,
                Gender = x.Gender,
                PhoneNumber = x.PhoneNumber,
                Email = x.Email,
                Address = x.Address,
                EmergencyContactName = x.EmergencyContactName,
                EmergencyContactPhone = x.EmergencyContactPhone,
                Allergies = x.Allergies,
                ChronicConditions = x.ChronicConditions,
                IsActive = x.IsActive,
                AppointmentsCount = x.Appointments.Count(),
                MedicalRecordsCount = x.MedicalRecords.Count(),
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt
            })
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<PatientResponse> CreateAsync(
        CreatePatientRequest request,
        CancellationToken cancellationToken = default)
    {
        ValidatePatient(
            request.DateOfBirth,
            request.Gender);

        var firstName = request.FirstName.Trim();
        var lastName = request.LastName.Trim();
        var email = NormalizeEmail(request.Email);
        var phone = NormalizeOptional(request.PhoneNumber);

        await ValidateDuplicateAsync(
            firstName,
            lastName,
            request.DateOfBirth!.Value,
            null,
            cancellationToken);

        var patient = new Patient
        {
            Id = Guid.NewGuid(),
            FirstName = firstName,
            LastName = lastName,
            DateOfBirth = request.DateOfBirth.Value,
            Gender = request.Gender!.Value,
            PhoneNumber = phone,
            Email = email,
            Address = NormalizeOptional(request.Address),
            EmergencyContactName = NormalizeOptional(
                request.EmergencyContactName),
            EmergencyContactPhone = NormalizeOptional(
                request.EmergencyContactPhone),
            Allergies = NormalizeOptional(request.Allergies),
            ChronicConditions = NormalizeOptional(
                request.ChronicConditions),
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        _context.Patients.Add(patient);

        await _context.SaveChangesAsync(cancellationToken);

        return MapPatient(patient, 0, 0);
    }

    public async Task<PatientResponse?> UpdateAsync(
        Guid id,
        UpdatePatientRequest request,
        CancellationToken cancellationToken = default)
    {
        var patient = await _context.Patients
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (patient is null)
        {
            return null;
        }

        ValidatePatient(
            request.DateOfBirth,
            request.Gender);

        var firstName = request.FirstName.Trim();
        var lastName = request.LastName.Trim();

        await ValidateDuplicateAsync(
            firstName,
            lastName,
            request.DateOfBirth!.Value,
            id,
            cancellationToken);

        patient.FirstName = firstName;
        patient.LastName = lastName;
        patient.DateOfBirth = request.DateOfBirth.Value;
        patient.Gender = request.Gender!.Value;
        patient.PhoneNumber = NormalizeOptional(
            request.PhoneNumber);
        patient.Email = NormalizeEmail(request.Email);
        patient.Address = NormalizeOptional(request.Address);
        patient.EmergencyContactName = NormalizeOptional(
            request.EmergencyContactName);
        patient.EmergencyContactPhone = NormalizeOptional(
            request.EmergencyContactPhone);
        patient.Allergies = NormalizeOptional(request.Allergies);
        patient.ChronicConditions = NormalizeOptional(
            request.ChronicConditions);
        patient.IsActive = request.IsActive!.Value;
        patient.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(id, cancellationToken);
    }

    public async Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var patient = await _context.Patients
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (patient is null)
        {
            return false;
        }

        var hasAppointments = await _context.Appointments
            .AnyAsync(
                x => x.PatientId == id,
                cancellationToken);

        var hasMedicalRecords = await _context.MedicalRecords
            .AnyAsync(
                x => x.PatientId == id,
                cancellationToken);

        if (hasAppointments || hasMedicalRecords)
        {
            throw new InvalidOperationException(
                "Cannot delete a patient with appointments or medical records.");
        }

        _context.Patients.Remove(patient);

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    private static void ValidatePatient(
        DateOnly? dateOfBirth,
        Gender? gender)
    {
        if (!dateOfBirth.HasValue)
        {
            throw new ArgumentException(
                "Date of birth is required.");
        }

        if (dateOfBirth.Value > DateOnly.FromDateTime(
                DateTime.UtcNow))
        {
            throw new ArgumentException(
                "Date of birth cannot be in the future.");
        }

        if (!gender.HasValue ||
            !Enum.IsDefined(typeof(Gender), gender.Value))
        {
            throw new ArgumentException(
                "Invalid gender value.");
        }
    }

    private async Task ValidateDuplicateAsync(
        string firstName,
        string lastName,
        DateOnly dateOfBirth,
        Guid? excludedPatientId,
        CancellationToken cancellationToken)
    {
        var normalizedFirstName = firstName.ToLowerInvariant();
        var normalizedLastName = lastName.ToLowerInvariant();

        var exists = await _context.Patients
            .AnyAsync(
                x => x.FirstName.ToLower() == normalizedFirstName &&
                     x.LastName.ToLower() == normalizedLastName &&
                     x.DateOfBirth == dateOfBirth &&
                     (!excludedPatientId.HasValue ||
                      x.Id != excludedPatientId.Value),
                cancellationToken);

        if (exists)
        {
            throw new InvalidOperationException(
                "A patient with the same name and date of birth already exists.");
        }
    }

    private static string? NormalizeOptional(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? null
            : value.Trim();
    }

    private static string? NormalizeEmail(string? email)
    {
        return string.IsNullOrWhiteSpace(email)
            ? null
            : email.Trim().ToLowerInvariant();
    }

    private static PatientResponse MapPatient(
        Patient patient,
        int appointmentsCount,
        int medicalRecordsCount)
    {
        return new PatientResponse
        {
            Id = patient.Id,
            FirstName = patient.FirstName,
            LastName = patient.LastName,
            DateOfBirth = patient.DateOfBirth,
            Gender = patient.Gender,
            PhoneNumber = patient.PhoneNumber,
            Email = patient.Email,
            Address = patient.Address,
            EmergencyContactName = patient.EmergencyContactName,
            EmergencyContactPhone = patient.EmergencyContactPhone,
            Allergies = patient.Allergies,
            ChronicConditions = patient.ChronicConditions,
            IsActive = patient.IsActive,
            AppointmentsCount = appointmentsCount,
            MedicalRecordsCount = medicalRecordsCount,
            CreatedAt = patient.CreatedAt,
            UpdatedAt = patient.UpdatedAt
        };
    }
}
