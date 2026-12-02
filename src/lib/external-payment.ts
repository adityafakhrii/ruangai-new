export const CODEPOLITAN_PAYMENT_BASE_URL =
  "https://pay.codepolitan.com/?slug=langganan-12-bulan&coupon=LANGGANAN12BULAN";

export interface PaymentPrefillProfile {
  email?: string | null;
  full_name?: string | null;
  whatsapp_number?: string | null;
}

export function buildCodepolitanPaymentUrl(
  profile?: PaymentPrefillProfile | null,
): string {
  const url = new URL(CODEPOLITAN_PAYMENT_BASE_URL);

  const email = profile?.email?.trim();
  const fullName = profile?.full_name?.trim();
  const phone = profile?.whatsapp_number?.trim();

  if (email) {
    url.searchParams.set("email", email);
  }
  if (fullName) {
    url.searchParams.set("fullname", fullName);
  }
  if (phone) {
    url.searchParams.set("phone", phone);
  }

  return url.toString();
}
