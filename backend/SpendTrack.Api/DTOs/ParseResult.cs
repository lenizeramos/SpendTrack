// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

using SpendTrack.Api.Entities;

namespace SpendTrack.Api.DTOs
{
    public class ParseResult
    {
        public List<Transaction> Transactions { get; set; } = new();
        public string SourceBank { get; set; } = string.Empty;
        public int ParserVersion { get; set; }
        public bool LowConfidence { get; set; }
    }
}
