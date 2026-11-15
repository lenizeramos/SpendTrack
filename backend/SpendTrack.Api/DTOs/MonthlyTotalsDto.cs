namespace SpendTrack.Api.DTOs
{
    public class MonthlyTotalsDto
    {
        public int Year { get; set; }
        public int Month { get; set; }
        public decimal Income { get; set; }
        public decimal Expenses { get; set; }
        public decimal Net { get; set; }
    }
}