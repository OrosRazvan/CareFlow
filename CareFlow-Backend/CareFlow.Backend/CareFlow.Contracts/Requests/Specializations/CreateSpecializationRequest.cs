
using System.ComponentModel.DataAnnotations;

namespace CareFlow.Contracts.Requests.Specializations;

public class CreateSpecializationRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    public bool IsActive { get; set; } = true;
}
