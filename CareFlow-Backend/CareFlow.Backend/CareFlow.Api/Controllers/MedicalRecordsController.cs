
using System.Security.Claims;
using CareFlow.Contracts.Requests.MedicalRecords;
using CareFlow.Services.MedicalRecords;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CareFlow.Api.Controllers;

[ApiController]
[Route("api/medical-records")]
[Authorize(Roles = "Admin,Doctor")]
public class MedicalRecordsController : ControllerBase
{
    private readonly IMedicalRecordService _medicalRecordService;

    public MedicalRecordsController(
        IMedicalRecordService medicalRecordService)
    {
        _medicalRecordService = medicalRecordService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] GetMedicalRecordsRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var doctorId = await ResolveDoctorScopeAsync(
                cancellationToken);

            if (User.IsInRole("Doctor") && !doctorId.HasValue)
            {
                return Forbid();
            }

            var result = await _medicalRecordService.GetAllAsync(
                request,
                doctorId,
                cancellationToken);

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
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

        var record = await _medicalRecordService.GetByIdAsync(
            id,
            doctorId,
            cancellationToken);

        if (record is null)
        {
            return NotFound(new
            {
                message = "Medical record not found."
            });
        }

        return Ok(record);
    }

    [HttpGet("patient/{patientId:guid}")]
    public async Task<IActionResult> GetByPatient(
        Guid patientId,
        [FromQuery] GetMedicalRecordsRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var doctorId = await ResolveDoctorScopeAsync(
                cancellationToken);

            if (User.IsInRole("Doctor") && !doctorId.HasValue)
            {
                return Forbid();
            }

            request.PatientId = patientId;

            var result = await _medicalRecordService.GetAllAsync(
                request,
                doctorId,
                cancellationToken);

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("doctor/{doctorId:guid}")]
    public async Task<IActionResult> GetByDoctor(
        Guid doctorId,
        [FromQuery] GetMedicalRecordsRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var currentDoctorId = await ResolveDoctorScopeAsync(
                cancellationToken);

            if (User.IsInRole("Doctor") &&
                (!currentDoctorId.HasValue ||
                 currentDoctorId.Value != doctorId))
            {
                return Forbid();
            }

            request.DoctorId = doctorId;

            var result = await _medicalRecordService.GetAllAsync(
                request,
                currentDoctorId,
                cancellationToken);

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost]
    [Authorize(Roles = "Doctor")]
    public async Task<IActionResult> Create(
        CreateMedicalRecordRequest request,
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
            var record = await _medicalRecordService.CreateAsync(
                request,
                doctorId.Value,
                cancellationToken);

            return CreatedAtAction(
                nameof(GetById),
                new { id = record.Id },
                record);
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
        UpdateMedicalRecordRequest request,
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
            var record = await _medicalRecordService.UpdateAsync(
                id,
                request,
                doctorId.Value,
                cancellationToken);

            if (record is null)
            {
                return NotFound(new
                {
                    message = "Medical record not found."
                });
            }

            return Ok(record);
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
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(
        Guid id,
        CancellationToken cancellationToken)
    {
        try
        {
            var deleted = await _medicalRecordService.DeleteAsync(
                id,
                cancellationToken);

            if (!deleted)
            {
                return NotFound(new
                {
                    message = "Medical record not found."
                });
            }

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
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

        return await _medicalRecordService.GetDoctorIdByUserIdAsync(
            userId,
            cancellationToken);
    }
}
