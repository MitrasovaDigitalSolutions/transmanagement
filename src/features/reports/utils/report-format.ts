const MONEY_FORMAT = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const NUMBER_FORMAT = new Intl.NumberFormat("id-ID");

export function formatReportMoney(value: number): string {
  return MONEY_FORMAT.format(value);
}

export function formatReportNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}
