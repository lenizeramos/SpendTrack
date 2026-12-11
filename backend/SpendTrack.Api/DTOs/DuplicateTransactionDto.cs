// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

using SpendTrack.Api.Entities;

namespace SpendTrack.Api.DTOs
{
    public class DuplicateTransactionDto
    {
        public int Index { get; set; }
        public Transaction Transaction { get; set; } = null!;
        public string Reason { get; set; } = string.Empty;
    }
}