export function formatRupiah(amount: number): string {
  if (amount <= 0) {
    return "GRATIS";
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyIdr(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.max(0, amount));
}

export function formatThousandsId(value: number | string): string {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return "0";
  const normalized = digits.replace(/^0+(?=\d)/, "");
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseThousandsId(raw: string | number): number {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

const SHORT_OCCUPATION_MAP: Record<string, string> = {
  "Software Engineer / Developer": "Developer",
  "Product Manager / Designer": "Product & Desain",
  "Content Creator & Digital Marketer": "Kreator & Marketing",
  "Data Analyst / AI Enthusiast": "Data & AI",
  "Pelaku Usaha / UMKM / Founder": "Pelaku Usaha",
  "Karyawan Swasta / Operasional / HR": "Karyawan",
  "ASN / Pegawai Pemerintahan / BUMN": "ASN / BUMN",
  "Guru / Dosen / Pendidik": "Pendidik",
  "Mahasiswa / Pelajar": "Mahasiswa",
  "Ibu Rumah Tangga / Pensiunan / Umum": "Umum",
};

export function formatShortOccupation(occupation: string): string {
  const trimmed = occupation.trim();
  if (!trimmed) return "Belum diisi";
  if (SHORT_OCCUPATION_MAP[trimmed]) return SHORT_OCCUPATION_MAP[trimmed];
  const firstSegment = trimmed.split(/[\/&]/)[0]?.trim();
  return firstSegment || trimmed;
}

export function formatEventDate(isoDate: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(isoDate));
}

export function formatEventTime(isoDate: string): string {
  const formatted = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(new Date(isoDate));

  return `${formatted.replace(":", ".")} WIB`;
}

export function getCategoryLabel(category: string): string {
  const map: Record<string, string> = {
    webinar: "Webinar",
    bootcamp: "Bootcamp",
    ai_update: "AI Update",
    workshop: "Workshop",
  };
  return map[category] ?? category;
}
