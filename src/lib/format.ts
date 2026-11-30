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
