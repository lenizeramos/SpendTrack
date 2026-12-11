// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

export type DashboardSummaryParams = {
  year: number;
  month: number;
};

export type SummaryTransaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  sourceBank?: string | null;
};

export type MonthlyTotals = {
  year: number;
  month: number;
  income: number;
  expenses: number;
  net: number;
};

export type DashboardSummary = {
  year: number;
  month: number;
  income: number;
  expenses: number;
  net: number;
  transactionCount: number;
  largestExpenses: SummaryTransaction[];
  monthlyTrend: MonthlyTotals[];
};
