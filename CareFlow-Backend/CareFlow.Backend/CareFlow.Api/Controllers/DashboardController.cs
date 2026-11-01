
using System.Security.Claims;
using CareFlow.Services.Dashboard;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CareFlow.Api.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(
        IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAdminDashboard(
        CancellationToken cancellationToken)
    {
        var result = await _dashboardService
            .GetAdminDashboardAsync(cancellationToken);

        return Ok(result);
    }

    [HttpGet("doctor")]
    [Authorize(Roles = "Doctor")]
    public async Task<IActionResult> GetDoctorDashboard(
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (!userId.HasValue)
        {
            return Unauthorized(new
            {
                message = "Invalid user identity."
            });
        }

        var result = await _dashboardService
            .GetDoctorDashboardAsync(
                userId.Value,
                cancellationToken);

        if (result is null)
        {
            return Forbid();
        }

        return Ok(result);
    }

    [HttpGet("receptionist")]
    [Authorize(Roles = "Receptionist")]
    public async Task<IActionResult> GetReceptionistDashboard(
        CancellationToken cancellationToken)
    {
        var result = await _dashboardService
            .GetReceptionistDashboardAsync(
                cancellationToken);

        return Ok(result);
    }

    [HttpGet("appointments-chart")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAppointmentsChart(
        [FromQuery] int? year,
        CancellationToken cancellationToken)
    {
        try
        {
            var selectedYear = year ??
                TimeZoneInfo.ConvertTimeFromUtc(
                    DateTime.UtcNow,
                    TimeZoneInfo.FindSystemTimeZoneById(
                        "Europe/Bucharest")).Year;

            var result = await _dashboardService
                .GetAppointmentsChartAsync(
                    selectedYear,
                    cancellationToken);

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpGet("appointment-statuses")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAppointmentStatuses(
        CancellationToken cancellationToken)
    {
        var result = await _dashboardService
            .GetAppointmentStatusesAsync(
                cancellationToken);

        return Ok(result);
    }

    [HttpGet("specializations")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetSpecializations(
        CancellationToken cancellationToken)
    {
        var result = await _dashboardService
            .GetSpecializationsAsync(
                cancellationToken);

        return Ok(result);
    }

    private Guid? GetCurrentUserId()
    {
        var value = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(value, out var userId))
        {
            value = User.FindFirstValue("sub");

            if (!Guid.TryParse(value, out userId))
            {
                return null;
            }
        }

        return userId;
    }
}
