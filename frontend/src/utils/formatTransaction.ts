// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

export const currencyFormatter = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
});

const DATE_TIME_WITHOUT_ZONE = /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

export function formatDate(value: string) {
  const date = new Date(DATE_TIME_WITHOUT_ZONE.test(value) ? `${value}Z` : value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatSignedAmount(amount: number) {
  const sign = amount < 0 ? "−" : amount > 0 ? "+" : "";
  return `${sign}${currencyFormatter.format(Math.abs(amount))}`;
}

export function formatMonth(
  year: number,
  month: number,
  style: "long" | "short" = "long",
) {
  return new Intl.DateTimeFormat("en-CA", {
    month: style,
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}