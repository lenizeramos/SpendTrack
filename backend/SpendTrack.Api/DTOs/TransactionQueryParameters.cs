// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

namespace SpendTrack.Api.DTOs
{
    public class TransactionQueryParameters
    {
        private const int MaxPageSize = 100;

        private int _page = 1;
        private int _pageSize = 20;

        public int Page
        {
            get => _page;
            set => _page = value < 1 ? 1 : value;
        }

        public int PageSize
        {
            get => _pageSize;
            set => _pageSize = value switch
            {
                < 1 => 20,
                > MaxPageSize => MaxPageSize,
                _ => value
            };
        }

        public string? Search { get; set; }

        public string SortBy { get; set; } = "date";

        public string SortDir { get; set; } = "desc";
    }
}
