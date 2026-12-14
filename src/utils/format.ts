export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "0 B";
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function formatPlateNumber(plate: string): string {
  return plate.trim().toUpperCase().replace(/\s+/g, " ");
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) {
    return "TM";
  }
  return parts.map((p) => p.charAt(0).toUpperCase()).join("");
}

export function formatModuleLabel(moduleKey: string): string {
  const map: Record<string, string> = {
    vehicles: "Kendaraan",
    "vehicle-types": "Tipe Kendaraan",
    crews: "Crew",
    schedules: "Jadwal",
    bookings: "Booking",
    facilities: "Fasilitas",
    users: "Pengguna",
    roles: "Role & Akses",
    media: "Galeri Media",
    settings: "Pengaturan",
  };
  return map[moduleKey] ?? moduleKey;
}

export function formatRupiah(amount: number): string {
  if (!Number.isFinite(amount)) {
    return "Rp 0";
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

/** Formats large Rupiah values into compact readable units (Rb, Jt, M) for KPIs & charts. */
export function formatCompactRupiah(amount: number): string {
  if (!Number.isFinite(amount)) {
    return "Rp 0";
  }
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, "")} M`;
  }
  if (abs >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")} Jt`;
  }
  if (abs >= 1_000) {
    return `Rp ${Math.round(amount / 1_000)} Rb`;
  }
  return `Rp ${Math.round(amount)}`;
}
