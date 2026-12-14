import type { MarketingReport, VehicleReport } from "@/types/reports.types";
import { formatDateId } from "@/utils/date";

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

/** Formats ISO YYYY-MM-DD period range into compact Indonesian display string. */
export function formatReportDateRange(from: string, to: string): string {
  if (!from || !to) return "Periode Aktif";
  if (from === to) return formatDateId(from, "d MMMM yyyy");
  const fromYear = from.slice(0, 4);
  const toYear = to.slice(0, 4);
  const fromFmt = fromYear === toYear ? "d MMM" : "d MMM yyyy";
  return `${formatDateId(from, fromFmt)} – ${formatDateId(to, "d MMM yyyy")}`;
}

/** Computes rounded payment collection percentage in [0, 100]. */
export function computeCollectionPct(paid: number, gross: number): number {
  if (gross <= 0 || !Number.isFinite(paid) || !Number.isFinite(gross)) {
    return 0;
  }
  return Math.max(0, Math.min(100, Math.round((paid / gross) * 100)));
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsvLines(headers: readonly string[], rows: readonly (readonly (string | number | null | undefined)[])[]): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(","));
  return `\uFEFF${[headerLine, ...bodyLines].join("\r\n")}`;
}

/** Builds UTF-8 BOM CSV string for vehicle performance report. */
export function buildVehicleReportCsv(report: VehicleReport): string {
  const headers = [
    "Armada",
    "Kode",
    "No. Polisi",
    "Tipe",
    "Kursi",
    "Booking",
    "Dibatalkan",
    "Hari Terpakai",
    "Utilisasi (%)",
    "Nilai Booking",
    "DP",
    "Pelunasan",
    "Sudah Dibayar",
    "Sisa Tagihan",
    "Hari Driver",
    "Hari Kondektur",
  ];
  const rows = report.rows.map((r) => [
    r.vehicle.name,
    r.vehicle.code,
    r.vehicle.plate_number,
    r.vehicle.vehicle_type.name ?? "-",
    r.vehicle.seat_capacity,
    r.bookings,
    r.cancelled,
    r.booked_days,
    Number(r.utilization_pct.toFixed(1)),
    r.gross_booking_value,
    r.dp_amount,
    r.settlement_amount,
    r.paid_amount,
    r.outstanding,
    r.driver_days,
    r.kondektur_days,
  ]);
  return toCsvLines(headers, rows);
}

/** Builds UTF-8 BOM CSV string for marketing performance report. */
export function buildMarketingReportCsv(report: MarketingReport): string {
  const headers = [
    "Marketing",
    "Booking",
    "Dibatalkan",
    "Customer Unik",
    "Penumpang",
    "Rata-rata Booking",
    "Nilai Booking",
    "DP",
    "Pelunasan",
    "Sudah Dibayar",
    "Sisa Tagihan",
  ];
  const rows = report.rows.map((r) => [
    r.marketing.name ?? "Tanpa Marketing",
    r.bookings,
    r.cancelled,
    r.unique_customers,
    r.passengers,
    r.average_booking_value,
    r.gross_booking_value,
    r.dp_amount,
    r.settlement_amount,
    r.paid_amount,
    r.outstanding,
  ]);
  return toCsvLines(headers, rows);
}

/** Triggers client-side CSV file download with UTF-8 MIME type. */
export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
