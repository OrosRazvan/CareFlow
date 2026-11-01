
using System.Security.Claims;
using CareFlow.Contracts.Requests.Appointments;
using CareFlow.Data.Database.Enums;
using CareFlow.Services.Appointments;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CareFlow.Api.Controllers;

[ApiController]
[Route("api/appointments")]
[Authorize(Roles = "Admin,Doctor,Receptionist")]
public class AppointmentsController : ControllerBase
{
    private readonly IAppointmentService _appointmentService;

    public AppointmentsController(
        IAppointmentService appointmentService)
    {
        _appointmentService = appointmentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] GetAppointmentsRequest request,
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

            var result = await _appointmentService.GetAllAsync(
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

        var appointment = await _appointmentService.GetByIdAsync(
            id,
            doctorId,
            cancellationToken);

        if (appointment is null)
        {
            return NotFound(new
            {
                message = "Appointment not found."
            });
        }

        return Ok(appointment);
    }

    [HttpGet("doctor/{doctorId:guid}")]
    public async Task<IActionResult> GetByDoctor(
        Guid doctorId,
        [FromQuery] GetAppointmentsRequest request,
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

            var result = await _appointmentService.GetAllAsync(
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

    [HttpGet("patient/{patientId:guid}")]
    public async Task<IActionResult> GetByPatient(
        Guid patientId,
        [FromQuery] GetAppointmentsRequest request,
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

            var result = await _appointmentService.GetAllAsync(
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

    [HttpPost]
    [Authorize(Roles = "Admin,Receptionist")]
    public async Task<IActionResult> Create(
        CreateAppointmentRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var appointment = await _appointmentService.CreateAsync(
                request,
                cancellationToken);

            return CreatedAtAction(
                nameof(GetById),
                new { id = appointment.Id },
                appointment);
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
    [Authorize(Roles = "Admin,Receptionist")]
    public async Task<IActionResult> Update(
        Guid id,
        UpdateAppointmentRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var appointment = await _appointmentService.UpdateAsync(
                id,
                request,
                cancellationToken);

            if (appointment is null)
            {
                return NotFound(new
                {
                    message = "Appointment not found."
                });
            }

            return Ok(appointment);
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

    [HttpPut("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(
        Guid id,
        UpdateAppointmentStatusRequest request,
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

            var appointment = await _appointmentService
                .UpdateStatusAsync(
                    id,
                    request,
                    doctorId,
                    cancellationToken);

            if (appointment is null)
            {
                return NotFound(new
                {
                    message = "Appointment not found."
                });
            }

            return Ok(appointment);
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
            var deleted = await _appointmentService.DeleteAsync(
                id,
                cancellationToken);

            if (!deleted)
            {
                return NotFound(new
                {
                    message = "Appointment not found."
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
            return null;
        }

        return await _appointmentService.GetDoctorIdByUserIdAsync(
            userId,
            cancellationToken);
    }
}
