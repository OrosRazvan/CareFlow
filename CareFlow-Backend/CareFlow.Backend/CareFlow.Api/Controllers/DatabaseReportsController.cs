
using CareFlow.Services.DatabaseReports;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Data.Common;
using System.Security.Claims;

namespace CareFlow.Api.Controllers;

[ApiController]
[Route("api/database-reports")]
[Authorize(Roles = "Admin,Doctor,Receptionist")]
public class DatabaseReportsController : ControllerBase
{
    private readonly IDatabaseReportsService _service;

    public DatabaseReportsController(IDatabaseReportsService service)
    {
        _service = service;
    }

    [HttpGet("patient/{id:guid}/prescriptions")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetPatientPrescriptions(
        Guid id,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _service.GetPatientPrescriptionsAsync(
                id,
                cancellationToken);

            return Ok(result);
        }
        catch (DbException ex)
        {
            return BadRequest(new { message = "Unable to generate patient prescriptions report." });
        }
    }

    [HttpGet("doctor/{id:guid}/activity")]
    [Authorize(Roles = "Admin,Doctor")]
    public async Task<IActionResult> GetDoctorActivity(
        Guid id,
        [FromQuery] int year,
        CancellationToken cancellationToken)
    {
        if (!await CanAccessDoctorAsync(id, cancellationToken))
        {
            return Forbid();
        }

        try
        {
            var result = await _service.GetDoctorActivityAsync(
                id,
                year,
                cancellationToken);

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (DbException)
        {
            return BadRequest(new { message = "Unable to generate doctor activity report." });
        }
    }

    [HttpGet("patient/{id:guid}/age")]
    public async Task<IActionResult> GetPatientAge(
        Guid id,
        CancellationToken cancellationToken)
    {
        if (!await CanAccessPatientAsync(id, cancellationToken))
        {
            return Forbid();
        }

        var result = await _service.GetPatientAgeAsync(
            id,
            cancellationToken);

        return result is null
            ? NotFound(new { message = "Patient not found." })
            : Ok(result);
    }

    [HttpGet("patient/{id:guid}/appointments-count")]
    public async Task<IActionResult> GetPatientAppointmentsCount(
        Guid id,
        CancellationToken cancellationToken)
    {
        if (!await CanAccessPatientAsync(id, cancellationToken))
        {
            return Forbid();
        }

        var result = await _service.GetPatientAppointmentsCountAsync(
            id,
            cancellationToken);

        return result is null
            ? NotFound(new { message = "Patient not found." })
            : Ok(result);
    }

    [HttpGet("doctor/{id:guid}/appointments-count")]
    [Authorize(Roles = "Admin,Doctor")]
    public async Task<IActionResult> GetDoctorAppointmentsCount(
        Guid id,
        CancellationToken cancellationToken)
    {
        if (!await CanAccessDoctorAsync(id, cancellationToken))
        {
            return Forbid();
        }

        var result = await _service.GetDoctorAppointmentsCountAsync(
            id,
            cancellationToken);

        return result is null
            ? NotFound(new { message = "Doctor not found." })
            : Ok(result);
    }

    private async Task<bool> CanAccessDoctorAsync(
        Guid doctorId,
        CancellationToken cancellationToken)
    {
        if (User.IsInRole("Admin"))
        {
            return true;
        }

        var currentDoctorId = await ResolveDoctorIdAsync(cancellationToken);

        return currentDoctorId.HasValue &&
               currentDoctorId.Value == doctorId;
    }

    private async Task<bool> CanAccessPatientAsync(
        Guid patientId,
        CancellationToken cancellationToken)
    {
        if (User.IsInRole("Admin") ||
            User.IsInRole("Receptionist"))
        {
            return true;
        }

        var doctorId = await ResolveDoctorIdAsync(cancellationToken);

        return doctorId.HasValue &&
               await _service.DoctorHasPatientAsync(
                   doctorId.Value,
                   patientId,
                   cancellationToken);
    }

    private async Task<Guid?> ResolveDoctorIdAsync(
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

        return await _service.GetDoctorIdByUserIdAsync(
            userId,
            cancellationToken);
    }
}
