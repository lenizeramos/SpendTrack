// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

using System.ComponentModel.DataAnnotations;

namespace SpendTrack.Api.DTOs
{
    public class DashboardQueryParameters
    {
        [Range(2000, 2100)]
        public int? Year { get; set; }

        [Range(1, 12)]
        public int? Month { get; set; }
    }
}