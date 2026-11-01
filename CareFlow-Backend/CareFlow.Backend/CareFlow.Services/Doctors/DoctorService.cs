
using CareFlow.Contracts.Requests.Doctors;
using CareFlow.Contracts.Responses.Doctors;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using CareFlow.Data.Database.Enums;
using Microsoft.EntityFrameworkCore;

namespace CareFlow.Services.Doctors;

public class DoctorService : IDoctorService
{
    private readonly CareFlowDbContext _context;

    public DoctorService(CareFlowDbContext context)
    {
        _context = context;
    }

    public async Task<PagedDoctorsResponse> GetAllAsync(
        GetDoctorsRequest request,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Doctors
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim();

            query = query.Where(x =>
                x.FirstName.Contains(search) ||
                x.LastName.Contains(search) ||
                x.Email.Contains(search) ||
                (x.LicenseNumber != null &&
                 x.LicenseNumber.Contains(search)));
        }

        if (request.SpecializationId.HasValue)
        {
            query = query.Where(x =>
                x.SpecializationId == request.SpecializationId.Value);
        }

        if (request.IsActive.HasValue)
        {
            query = query.Where(x =>
                x.IsActive == request.IsActive.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var totalPages = (int)Math.Ceiling(
            totalCount / (double)request.PageSize);

        var skip = ((long)request.Page - 1) * request.PageSize;

        if (skip > int.MaxValue)
        {
            return new PagedDoctorsResponse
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
            .Select(x => new DoctorResponse
            {
                Id = x.Id,
                UserId = x.UserId,
                SpecializationId = x.SpecializationId,
                SpecializationName = x.Specialization.Name,
                FirstName = x.FirstName,
                LastName = x.LastName,
                Email = x.Email,
                PhoneNumber = x.PhoneNumber,
                LicenseNumber = x.LicenseNumber,
                Biography = x.Biography,
                IsActive = x.IsActive,
                AppointmentsCount = x.Appointments.Count(),
                MedicalRecordsCount = x.MedicalRecords.Count(),
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt
            })
            .ToListAsync(cancellationToken);

        return new PagedDoctorsResponse
        {
            Items = items,
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize,
            TotalPages = totalPages
        };
    }

    public async Task<DoctorResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Doctors
            .AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new DoctorResponse
            {
                Id = x.Id,
                UserId = x.UserId,
                SpecializationId = x.SpecializationId,
                SpecializationName = x.Specialization.Name,
                FirstName = x.FirstName,
                LastName = x.LastName,
                Email = x.Email,
                PhoneNumber = x.PhoneNumber,
                LicenseNumber = x.LicenseNumber,
                Biography = x.Biography,
                IsActive = x.IsActive,
                AppointmentsCount = x.Appointments.Count(),
                MedicalRecordsCount = x.MedicalRecords.Count(),
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt
            })
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<DoctorResponse> CreateAsync(
        CreateDoctorRequest request,
        CancellationToken cancellationToken = default)
    {
        await ValidateReferencesAsync(
            request.UserId,
            request.SpecializationId,
            null,
            cancellationToken);

        var email = request.Email.Trim().ToLowerInvariant();
        var license = NormalizeOptional(request.LicenseNumber);

        await ValidateUniqueFieldsAsync(
            email,
            license,
            null,
            cancellationToken);

        var doctor = new Doctor
        {
            Id = Guid.NewGuid(),
            UserId = request.UserId,
            SpecializationId = request.SpecializationId,
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = email,
            PhoneNumber = NormalizeOptional(request.PhoneNumber),
            LicenseNumber = license,
            Biography = NormalizeOptional(request.Biography),
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        _context.Doctors.Add(doctor);

        await _context.SaveChangesAsync(cancellationToken);

        return (await GetByIdAsync(
            doctor.Id,
            cancellationToken))!;
    }

    public async Task<DoctorResponse?> UpdateAsync(
        Guid id,
        UpdateDoctorRequest request,
        CancellationToken cancellationToken = default)
    {
        var doctor = await _context.Doctors
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (doctor is null)
        {
            return null;
        }

        await ValidateReferencesAsync(
            request.UserId,
            request.SpecializationId,
            id,
            cancellationToken);

        var email = request.Email.Trim().ToLowerInvariant();
        var license = NormalizeOptional(request.LicenseNumber);

        await ValidateUniqueFieldsAsync(
            email,
            license,
            id,
            cancellationToken);

        doctor.UserId = request.UserId;
        doctor.SpecializationId = request.SpecializationId;
        doctor.FirstName = request.FirstName.Trim();
        doctor.LastName = request.LastName.Trim();
        doctor.Email = email;
        doctor.PhoneNumber = NormalizeOptional(request.PhoneNumber);
        doctor.LicenseNumber = license;
        doctor.Biography = NormalizeOptional(request.Biography);
        doctor.IsActive = request.IsActive!.Value;
        doctor.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(id, cancellationToken);
    }

    public async Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var doctor = await _context.Doctors
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (doctor is null)
        {
            return false;
        }

        var hasAppointments = await _context.Appointments
            .AnyAsync(
                x => x.DoctorId == id,
                cancellationToken);

        var hasMedicalRecords = await _context.MedicalRecords
            .AnyAsync(
                x => x.DoctorId == id,
                cancellationToken);

        if (hasAppointments || hasMedicalRecords)
        {
            throw new InvalidOperationException(
                "Cannot delete a doctor with appointments or medical records.");
        }

        _context.Doctors.Remove(doctor);

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    private async Task ValidateReferencesAsync(
        Guid? userId,
        Guid specializationId,
        Guid? excludedDoctorId,
        CancellationToken cancellationToken)
    {
        var specialization = await _context.Specializations
            .AsNoTracking()
            .FirstOrDefaultAsync(
                x => x.Id == specializationId,
                cancellationToken);

        if (specialization is null || !specialization.IsActive)
        {
            throw new ArgumentException(
                "Specialization does not exist or is inactive.");
        }

        if (!userId.HasValue)
        {
            return;
        }

        var user = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(
                x => x.Id == userId.Value,
                cancellationToken);

        if (user is null ||
            !user.IsActive ||
            user.Role != UserRole.Doctor)
        {
            throw new ArgumentException(
                "User must exist, be active and have the Doctor role.");
        }

        var alreadyAssigned = await _context.Doctors
            .AnyAsync(
                x => x.UserId == userId.Value &&
                     (!excludedDoctorId.HasValue ||
                      x.Id != excludedDoctorId.Value),
                cancellationToken);

        if (alreadyAssigned)
        {
            throw new InvalidOperationException(
                "This user is already assigned to another doctor.");
        }
    }

    private async Task ValidateUniqueFieldsAsync(
        string email,
        string? licenseNumber,
        Guid? excludedDoctorId,
        CancellationToken cancellationToken)
    {
        var emailExists = await _context.Doctors
            .AnyAsync(
                x => x.Email == email &&
                     (!excludedDoctorId.HasValue ||
                      x.Id != excludedDoctorId.Value),
                cancellationToken);

        if (emailExists)
        {
            throw new InvalidOperationException(
                "A doctor with this email already exists.");
        }

        if (licenseNumber is null)
        {
            return;
        }

        var licenseExists = await _context.Doctors
            .AnyAsync(
                x => x.LicenseNumber == licenseNumber &&
                     (!excludedDoctorId.HasValue ||
                      x.Id != excludedDoctorId.Value),
                cancellationToken);

        if (licenseExists)
        {
            throw new InvalidOperationException(
                "A doctor with this license number already exists.");
        }
    }

    private static string? NormalizeOptional(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? null
            : value.Trim();
    }
}
