using SpendTrack.Api.DTOs;

namespace SpendTrack.Api.Services
{
    public interface IDashboardService
    {
        Task<DashboardSummaryDto> GetSummaryAsync(int year, int month);
    }
}