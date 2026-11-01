
using System.Security.Claims;
using CareFlow.Contracts.Requests.Prescriptions;
using CareFlow.Services.Prescriptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CareFlow.Api.Controllers;

[ApiController]
[Route("api/prescriptions")]
[Authorize(Roles = "Admin,Doctor")]
public class PrescriptionsController : ControllerBase
{
    private readonly IPrescriptionService _prescriptionService;

    public PrescriptionsController(
        IPrescriptionService prescriptionService)
    {
        _prescriptionService = prescriptionService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] GetPrescriptionsRequest request,
        CancellationToken cancellationToken)
    {
        var doctorId = await ResolveDoctorScopeAsync(
            cancellationToken);

        if (User.IsInRole("Doctor") && !doctorId.HasValue)
        {
            return Forbid();
        }

        var result = await _prescriptionService.GetAllAsync(
            request,
            doctorId,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var doctorId = await ResolveDoctorScopeAsync(
            cancellationToken);

        if (User.IsInRole("Doctor") && !doctorId.HasValue)
        {
            return Forbid();
        }

        var prescription = await _prescriptionService.GetByIdAsync(
            id,
            doctorId,
            cancellationToken);

        if (prescription is null)
        {
            return NotFound(new
            {
                message = "Prescription not found."
            });
        }

        return Ok(prescription);
    }

    [HttpGet("medical-record/{medicalRecordId:guid}")]
    public async Task<IActionResult> GetByMedicalRecord(
        Guid medicalRecordId,
        [FromQuery] GetPrescriptionsRequest request,
        CancellationToken cancellationToken)
    {
        var doctorId = await ResolveDoctorScopeAsync(
            cancellationToken);

        if (User.IsInRole("Doctor") && !doctorId.HasValue)
        {
            return Forbid();
        }

        request.MedicalRecordId = medicalRecordId;

        var result = await _prescriptionService.GetAllAsync(
            request,
            doctorId,
            cancellationToken);

        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Doctor")]
    public async Task<IActionResult> Create(
        CreatePrescriptionRequest request,
        CancellationToken cancellationToken)
    {
        var doctorId = await ResolveDoctorScopeAsync(
            cancellationToken);

        if (!doctorId.HasValue)
        {
            return Forbid();
        }

        try
        {
            var prescription = await _prescriptionService.CreateAsync(
                request,
                doctorId.Value,
                cancellationToken);

            return CreatedAtAction(
                nameof(GetById),
                new { id = prescription.Id },
                prescription);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Doctor")]
    public async Task<IActionResult> Update(
        Guid id,
        UpdatePrescriptionRequest request,
        CancellationToken cancellationToken)
    {
        var doctorId = await ResolveDoctorScopeAsync(
            cancellationToken);

        if (!doctorId.HasValue)
        {
            return Forbid();
        }

        try
        {
            var prescription = await _prescriptionService.UpdateAsync(
                id,
                request,
                doctorId.Value,
                cancellationToken);

            if (prescription is null)
            {
                return NotFound(new
                {
                    message = "Prescription not found."
                });
            }

            return Ok(prescription);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Doctor")]
    public async Task<IActionResult> Delete(
        Guid id,
        CancellationToken cancellationToken)
    {
        var doctorId = await ResolveDoctorScopeAsync(
            cancellationToken);

        if (!doctorId.HasValue)
        {
            return Forbid();
        }

        var deleted = await _prescriptionService.DeleteAsync(
            id,
            doctorId.Value,
            cancellationToken);

        if (!deleted)
        {
            return NotFound(new
            {
                message = "Prescription not found."
            });
        }

        return NoContent();
    }

    private async Task<Guid?> ResolveDoctorScopeAsync(
        CancellationToken cancellationToken)
    {
        if (!User.IsInRole("Doctor"))
        {
            return null;
        }

        var userIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userIdValue, out var userId))
        {
            userIdValue = User.FindFirstValue("sub");

            if (!Guid.TryParse(userIdValue, out userId))
            {
                return null;
            }
        }

        return await _prescriptionService.GetDoctorIdByUserIdAsync(
            userId,
            cancellationToken);
    }
}
