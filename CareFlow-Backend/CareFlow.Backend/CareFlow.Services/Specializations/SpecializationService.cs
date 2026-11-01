
using CareFlow.Contracts.Requests.Specializations;
using CareFlow.Contracts.Responses.Specializations;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using Microsoft.EntityFrameworkCore;

namespace CareFlow.Services.Specializations;

public class SpecializationService : ISpecializationService
{
    private readonly CareFlowDbContext _context;

    public SpecializationService(CareFlowDbContext context)
    {
        _context = context;
    }

    public async Task<PagedSpecializationsResponse> GetAllAsync(
        GetSpecializationsRequest request,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Specializations
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim();

            query = query.Where(x =>
                x.Name.Contains(search) ||
                (x.Description != null &&
                 x.Description.Contains(search)));
        }

        if (request.IsActive.HasValue)
        {
            query = query.Where(
                x => x.IsActive == request.IsActive.Value);
        }

        var totalCount = await query.CountAsync(
            cancellationToken);

        var totalPages = (int)Math.Ceiling(
            totalCount / (double)request.PageSize);

        var skip = ((long)request.Page - 1) * request.PageSize;

        if (skip > int.MaxValue)
        {
            return new PagedSpecializationsResponse
            {
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize,
                TotalPages = totalPages
            };
        }

        var items = await query
            .OrderBy(x => x.Name)
            .ThenBy(x => x.Id)
            .Skip((int)skip)
            .Take(request.PageSize)
            .Select(x => new SpecializationResponse
            {
                Id = x.Id,
                Name = x.Name,
                Description = x.Description,
                IsActive = x.IsActive,
                DoctorsCount = x.Doctors.Count(),
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt
            })
            .ToListAsync(cancellationToken);

        return new PagedSpecializationsResponse
        {
            Items = items,
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize,
            TotalPages = totalPages
        };
    }

    public async Task<SpecializationResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Specializations
            .AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new SpecializationResponse
            {
                Id = x.Id,
                Name = x.Name,
                Description = x.Description,
                IsActive = x.IsActive,
                DoctorsCount = x.Doctors.Count(),
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt
            })
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<SpecializationResponse> CreateAsync(
        CreateSpecializationRequest request,
        CancellationToken cancellationToken = default)
    {
        var name = request.Name.Trim();

        if (name.Length < 2 || name.Length > 100)
        {
            throw new ArgumentException(
                "Specialization name must contain between 2 and 100 characters.");
        }

        var normalizedName = name.ToLower();

        var exists = await _context.Specializations
            .AnyAsync(
                x => x.Name.ToLower() == normalizedName,
                cancellationToken);

        if (exists)
        {
            throw new InvalidOperationException(
                "A specialization with this name already exists.");
        }

        var specialization = new Specialization
        {
            Id = Guid.NewGuid(),
            Name = name,
            Description = NormalizeDescription(
                request.Description),
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        _context.Specializations.Add(specialization);

        await _context.SaveChangesAsync(cancellationToken);

        return MapSpecialization(specialization, 0);
    }

    public async Task<SpecializationResponse?> UpdateAsync(
        Guid id,
        UpdateSpecializationRequest request,
        CancellationToken cancellationToken = default)
    {
        var specialization = await _context.Specializations
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (specialization is null)
        {
            return null;
        }

        var name = request.Name.Trim();

        if (name.Length < 2 || name.Length > 100)
        {
            throw new ArgumentException(
                "Specialization name must contain between 2 and 100 characters.");
        }

        var normalizedName = name.ToLower();

        var exists = await _context.Specializations
            .AnyAsync(
                x => x.Id != id &&
                     x.Name.ToLower() == normalizedName,
                cancellationToken);

        if (exists)
        {
            throw new InvalidOperationException(
                "A specialization with this name already exists.");
        }

        specialization.Name = name;
        specialization.Description = NormalizeDescription(
            request.Description);
        specialization.IsActive = request.IsActive!.Value;
        specialization.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        var doctorsCount = await _context.Doctors
            .CountAsync(
                x => x.SpecializationId == id,
                cancellationToken);

        return MapSpecialization(
            specialization,
            doctorsCount);
    }

    public async Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var specialization = await _context.Specializations
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);

        if (specialization is null)
        {
            return false;
        }

        var hasDoctors = await _context.Specializations
            .AnyAsync(
                x => x.Id == id && x.Doctors.Any(),
                cancellationToken);

        if (hasDoctors)
        {
            throw new InvalidOperationException(
                "Cannot delete a specialization assigned to doctors.");
        }

        _context.Specializations.Remove(specialization);

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    private static string? NormalizeDescription(
        string? description)
    {
        return string.IsNullOrWhiteSpace(description)
            ? null
            : description.Trim();
    }

    private static SpecializationResponse MapSpecialization(
        Specialization specialization,
        int doctorsCount)
    {
        return new SpecializationResponse
        {
            Id = specialization.Id,
            Name = specialization.Name,
            Description = specialization.Description,
            IsActive = specialization.IsActive,
            DoctorsCount = doctorsCount,
            CreatedAt = specialization.CreatedAt,
            UpdatedAt = specialization.UpdatedAt
        };
    }
}
