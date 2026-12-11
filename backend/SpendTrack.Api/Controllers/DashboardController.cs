// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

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