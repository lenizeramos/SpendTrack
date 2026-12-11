// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

using SpendTrack.Api.DTOs;
using SpendTrack.Api.Entities;
using SpendTrack.Api.Repositories;

namespace SpendTrack.Api.Services
{
    public class DashboardService : IDashboardService
    {
        private const int TrendMonths = 6;
        private const int LargestExpensesCount = 5;

        private readonly ITransactionRepository _repository;

        public DashboardService(ITransactionRepository repository)
        {
            _repository = repository;
        }

        public async Task<DashboardSummaryDto> GetSummaryAsync(int year, int month)
        {
            var monthStart = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);
            var monthEnd = monthStart.AddMonths(1);
            var trendStart = monthStart.AddMonths(-(TrendMonths - 1));

            var transactions = await _repository.GetByDateRangeAsync(trendStart, monthEnd);

            var monthTransactions = transactions
                .Where(t => t.Date >= monthStart)
                .ToList();

            var totals = CalculateTotals(monthTransactions);

            return new DashboardSummaryDto
            {
                Year = year,
                Month = month,
                Income = totals.Income,
                Expenses = totals.Expenses,
                Net = totals.Net,
                TransactionCount = monthTransactions.Count,
                LargestExpenses = GetLargestExpenses(monthTransactions),
                MonthlyTrend = BuildMonthlyTrend(transactions, trendStart),
            };
        }

        private static List<SummaryTransactionDto> GetLargestExpenses(
            IEnumerable<Transaction> transactions)
        {
            return transactions
                .Where(t => t.Amount < 0)
                .OrderBy(t => t.Amount)
                .Take(LargestExpensesCount)
                .Select(t => new SummaryTransactionDto
                {
                    Id = t.Id ?? string.Empty,
                    Date = t.Date,
                    Description = t.Description,
                    Amount = t.Amount,
                    SourceBank = t.SourceBank,
                })
                .ToList();
        }

        private static List<MonthlyTotalsDto> BuildMonthlyTrend(
            IReadOnlyList<Transaction> transactions,
            DateTime trendStart)
        {
            var trend = new List<MonthlyTotalsDto>();

            for (var i = 0; i < TrendMonths; i++)
            {
                var start = trendStart.AddMonths(i);
                var end = start.AddMonths(1);

                var totals = CalculateTotals(
                    transactions.Where(t => t.Date >= start && t.Date < end));

                trend.Add(new MonthlyTotalsDto
                {
                    Year = start.Year,
                    Month = start.Month,
                    Income = totals.Income,
                    Expenses = totals.Expenses,
                    Net = totals.Net,
                });
            }

            return trend;
        }

        private static (decimal Income, decimal Expenses, decimal Net) CalculateTotals(
            IEnumerable<Transaction> transactions)
        {
            decimal income = 0;
            decimal expenses = 0;

            foreach (var transaction in transactions)
            {
                if (transaction.Amount > 0)
                    income += transaction.Amount;
                else if (transaction.Amount < 0)
                    expenses += -transaction.Amount;
            }

            return (income, expenses, income - expenses);
        }
    }
}