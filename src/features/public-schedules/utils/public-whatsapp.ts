import type { PublicVehicle } from "@/types/domain.types";
import { formatDateFullId, formatDateId } from "@/utils/date";

export type PublicWhatsAppContext =
  | {
      source: "availability";
      companyName: string;
      vehicle: PublicVehicle;
      from: string;
      to: string;
      totalDays: number;
    }
  | {
      source: "calendar";
      companyName: string;
      vehicle: PublicVehicle;
      dateYmd: string;
      isBusy: boolean;
    }
  | {
      source: "gallery";
      companyName: string;
      vehicle: PublicVehicle;
    };

export function normalizeWhatsAppNumber(
  rawPhone: string | null | undefined
): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length < 6) return null;
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

function formatAvailabilityRangeLabel(from: string, to: string): string {
  if (!to || from === to) {
    return formatDateId(from, "d MMMM yyyy");
  }
  return `${formatDateId(from, "d MMM")} – ${formatDateId(to, "d MMM yyyy")}`;
}

export function buildPublicWhatsAppMessage(
  context: PublicWhatsAppContext
): string {
  const { companyName, vehicle } = context;
  const typeSeatLine = `${vehicle.vehicle_type.name} (${vehicle.seat_capacity} kursi)`;

  if (context.source === "availability") {
    const rangeLabel = formatAvailabilityRangeLabel(context.from, context.to);
    return [
      `Halo Admin *${companyName}*,`,
      "Saya ingin menanyakan ketersediaan dan estimasi tarif sewa armada berikut:",
      "",
      "*DETAIL ARMADA*",
      `- Armada : *${vehicle.name}*`,
      `- Tipe / Kapasitas : ${typeSeatLine}`,
      "",
      "*RENCANA PERJALANAN*",
      `- Tanggal : *${rangeLabel}* _(${context.totalDays} hari)_`,
      "- Tujuan / Rute : _[Isi tujuan perjalanan]_",
      "- Titik Jemput : _[Isi lokasi penjemputan]_",
      "",
      "Mohon informasinya mengenai _ketersediaan unit serta rincian biaya sewanya_. Terima kasih.",
    ].join("\n");
  }

  if (context.source === "calendar") {
    const dateLabel = formatDateFullId(context.dateYmd);
    if (context.isBusy) {
      return [
        `Halo Admin *${companyName}*,`,
        `Saya melihat pada kalender bahwa armada berikut sudah terisi pada tanggal *${dateLabel}*:`,
        "",
        "*DETAIL ARMADA*",
        `- Armada : *${vehicle.name}*`,
        `- Tipe / Kapasitas : ${typeSeatLine}`,
        "",
        "Apakah ada rekomendasi _unit lain yang tersedia atau jadwal terdekatnya_? Terima kasih.",
      ].join("\n");
    }

    return [
      `Halo Admin *${companyName}*,`,
      "Saya melihat jadwal di kalender dan berminat memesan armada berikut:",
      "",
      "*DETAIL ARMADA*",
      `- Armada : *${vehicle.name}*`,
      `- Tipe / Kapasitas : ${typeSeatLine}`,
      "",
      "*JADWAL SEWA*",
      `- Tanggal Pilihan : *${dateLabel}*`,
      "- Tujuan / Rute : _[Isi tujuan perjalanan]_",
      "- Titik Jemput : _[Isi lokasi penjemputan]_",
      "",
      "Mohon informasi _rincian harga sewa dan cara pemesanannya_. Terima kasih.",
    ].join("\n");
  }

  return [
    `Halo Admin *${companyName}*,`,
    "Saya tertarik setelah melihat daftar armada dan ingin menanyakan detail unit berikut:",
    "",
    "*INFORMASI ARMADA*",
    `- Armada : *${vehicle.name}*`,
    `- Tipe : ${vehicle.vehicle_type.name}`,
    `- Kapasitas : ${vehicle.seat_capacity} kursi`,
    "",
    "Mohon informasi mengenai _spesifikasi, fasilitas, ketersediaan jadwal, serta estimasi tarif sewanya_. Terima kasih.",
  ].join("\n");
}

export function buildPublicWhatsAppUrl(
  rawPhone: string | null | undefined,
  context: PublicWhatsAppContext
): string | null {
  const waNumber = normalizeWhatsAppNumber(rawPhone);
  if (!waNumber) return null;
  const text = encodeURIComponent(buildPublicWhatsAppMessage(context));
  return `https://wa.me/${waNumber}?text=${text}`;
}
