import type { OptionItem } from "@/components/ui/input-option";
import type { Crew } from "@/types/domain.types";

export function buildBookingCrewOptions(
  crews: Crew[],
  isDriver: boolean
): OptionItem[] {
  return crews.map((c) => {
    let description = c.phone ?? undefined;
    if (isDriver) {
      description = c.sim_type ? `SIM ${c.sim_type}` : c.phone ?? undefined;
    }
    return { value: String(c.id), label: c.name, description };
  });
}

export function buildBookingMarketingOptions(
  drivers: Crew[],
  kondekturs: Crew[]
): OptionItem[] {
  const seen = new Map<number, Crew>();
  for (const crew of [...drivers, ...kondekturs]) {
    seen.set(crew.id, crew);
  }
  return Array.from(seen.values())
    .sort((a, b) => a.name.localeCompare(b.name, "id"))
    .map((c) => ({
      value: String(c.id),
      label: c.name,
      description: c.phone ?? (c.sim_type ? `SIM ${c.sim_type}` : undefined),
    }));
}

export function getBookingModalCopy(
  isReview: boolean,
  isEdit: boolean,
  bookingId?: number
): { title: string; description: string } {
  if (isReview) {
    return {
      title: "Konfirmasi Ringkasan Booking",
      description: "Cek kembali seluruh data sebelum menyimpan transaksi booking.",
    };
  }
  if (isEdit) {
    return {
      title: `Edit Booking #${bookingId ?? ""}`,
      description:
        "Ubah data customer, jadwal, armada/crew, atau pembayaran secara atomik.",
    };
  }
  return {
    title: "Buat Booking Armada",
    description:
      "Catat penyewaan armada. Jadwal pada rentang tanggal akan otomatis terkunci di kalender.",
  };
}
