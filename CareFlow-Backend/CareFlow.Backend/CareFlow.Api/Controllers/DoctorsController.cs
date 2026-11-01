
using CareFlow.Contracts.Requests.Doctors;
using CareFlow.Services.Doctors;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CareFlow.Api.Controllers;

[ApiController]
[Route("api/doctors")]
[Authorize]
public class DoctorsController : ControllerBase
{
    private readonly IDoctorService _doctorService;

    public DoctorsController(IDoctorService doctorService)
    {
        _doctorService = doctorService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] GetDoctorsRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _doctorService.GetAllAsync(
            request,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var doctor = await _doctorService.GetByIdAsync(
            id,
            cancellationToken);

        if (doctor is null)
        {
            return NotFound(new
            {
                message = "Doctor not found."
            });
        }

        return Ok(doctor);
    }

    [HttpGet("specialization/{specializationId:guid}")]
    public async Task<IActionResult> GetBySpecialization(
        Guid specializationId,
        [FromQuery] GetDoctorsRequest request,
        CancellationToken cancellationToken)
    {
        request.SpecializationId = specializationId;

        var result = await _doctorService.GetAllAsync(
            request,
            cancellationToken);

        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(
        CreateDoctorRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var doctor = await _doctorService.CreateAsync(
                request,
                cancellationToken);

            return CreatedAtAction(
                nameof(GetById),
                new { id = doctor.Id },
                doctor);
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
        UpdateDoctorRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var doctor = await _doctorService.UpdateAsync(
                id,
                request,
                cancellationToken);

            if (doctor is null)
            {
                return NotFound(new
                {
                    message = "Doctor not found."
                });
            }

            return Ok(doctor);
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
            var deleted = await _doctorService.DeleteAsync(
                id,
                cancellationToken);

            if (!deleted)
            {
                return NotFound(new
                {
                    message = "Doctor not found."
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
