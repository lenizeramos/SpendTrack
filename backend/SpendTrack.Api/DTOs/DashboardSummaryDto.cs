namespace SpendTrack.Api.DTOs
{
    public class DashboardSummaryDto
    {
        public int Year { get; set; }
        public int Month { get; set; }

        public decimal Income { get; set; }
        public decimal Expenses { get; set; }
        public decimal Net { get; set; }
        public int TransactionCount { get; set; }

        public List<SummaryTransactionDto> LargestExpenses { get; set; } = new();
        public List<MonthlyTotalsDto> MonthlyTrend { get; set; } = new();
    }
}