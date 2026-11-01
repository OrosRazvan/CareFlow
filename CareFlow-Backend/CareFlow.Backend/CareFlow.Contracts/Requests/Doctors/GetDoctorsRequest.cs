
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Doctors;

public class GetDoctorsRequest
{
    [StringLength(100)]
    public string? Search { get; set; }

    public Guid? SpecializationId { get; set; }

    public bool? IsActive { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}
