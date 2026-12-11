// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

namespace SpendTrack.Api.DTOs
{
    public class ImportTransactionsResult
    {
        public bool RequiresConfirmation { get; set; }

        public string Message { get; set; } = string.Empty;

        public List<DuplicateTransactionDto> Duplicates { get; set; } = new();

        public int ImportedCount { get; set; }

        public int SkippedCount { get; set; }

        public int TotalCount { get; set; }
    }
}