// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

using SpendTrack.Api.Entities;

namespace SpendTrack.Api.Services
{
    public interface IBankCsvParser
    {
        string BankId { get; }
        int Version { get; }
        double Confidence(IReadOnlyList<string[]> firstRows);
        IEnumerable<Transaction> Parse(IReadOnlyList<string[]> rows);
    }
}