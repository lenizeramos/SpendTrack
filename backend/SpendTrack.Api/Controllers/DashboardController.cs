using Microsoft.AspNetCore.Mvc;
using SpendTrack.Api.DTOs;
using SpendTrack.Api.Services;

namespace SpendTrack.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [HttpGet("summary")]
        public async Task<ActionResult<DashboardSummaryDto>> GetSummary(
            [FromQuery] DashboardQueryParameters query)
        {
            var now = DateTime.UtcNow;

            var summary = await _dashboardService.GetSummaryAsync(
                query.Year ?? now.Year,
                query.Month ?? now.Month);

            return Ok(summary);
        }
    }
}