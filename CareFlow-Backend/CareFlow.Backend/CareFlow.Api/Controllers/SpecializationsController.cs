
using CareFlow.Contracts.Requests.Specializations;
using CareFlow.Services.Specializations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CareFlow.Api.Controllers;

[ApiController]
[Route("api/specializations")]
[Authorize]
public class SpecializationsController : ControllerBase
{
    private readonly ISpecializationService _specializationService;

    public SpecializationsController(
        ISpecializationService specializationService)
    {
        _specializationService = specializationService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] GetSpecializationsRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _specializationService.GetAllAsync(
            request,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var specialization = await _specializationService
            .GetByIdAsync(id, cancellationToken);

        if (specialization is null)
        {
            return NotFound(new
            {
                message = "Specialization not found."
            });
        }

        return Ok(specialization);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(
        CreateSpecializationRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var specialization = await _specializationService
                .CreateAsync(request, cancellationToken);

            return CreatedAtAction(
                nameof(GetById),
                new { id = specialization.Id },
                specialization);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                message = ex.Message
            });
        }
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(
        Guid id,
        UpdateSpecializationRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var specialization = await _specializationService
                .UpdateAsync(
                    id,
                    request,
                    cancellationToken);

            if (specialization is null)
            {
                return NotFound(new
                {
                    message = "Specialization not found."
                });
            }

            return Ok(specialization);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                message = ex.Message
            });
        }
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(
        Guid id,
        CancellationToken cancellationToken)
    {
        try
        {
            var deleted = await _specializationService
                .DeleteAsync(id, cancellationToken);

            if (!deleted)
            {
                return NotFound(new
                {
                    message = "Specialization not found."
                });
            }

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                message = ex.Message
            });
        }
    }
}
