import { cookies } from "next/headers";
import crypto from "crypto";
import type {
  CertificateRecord,
  EventFeedbackRecord,
  OrderRecord,
  RegistrationRecord,
} from "@/types/database";

const ORDERS_COOKIE = "ruangai_mvp_orders";
const REGS_COOKIE = "ruangai_mvp_regs";
const PROFILE_COOKIE = "ruangai_mvp_profile";
const CERTS_COOKIE = "ruangai_mvp_certs";
const FEEDBACK_COOKIE = "ruangai_mvp_feedback";

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

export interface DemoAiSurvey {
  frequency: string;
  goal: string;
  priority_topic: string;
  submitted_at: string;
}

export interface DemoProfile {
  full_name: string;
  certificate_name: string;
  certificate_name_locked?: boolean;
  email: string;
  whatsapp_number: string;
  city?: string;
  occupation: string;
  organization: string;
  referral_source?: string;
  ai_survey?: DemoAiSurvey;
  onboarding_completed?: boolean;
}

const DEFAULT_DEMO_PROFILE: DemoProfile = {
  full_name: "Peserta Demo",
  certificate_name: "Aditya Fakhri",
  email: "peserta@ruangai.id",
  whatsapp_number: "",
  city: "",
  occupation: "",
  organization: "",
  referral_source: "",
  onboarding_completed: false,
};

const DEMO_VOUCHERS: Record<
  string,
  { type: "percent" | "fixed"; value: number; label: string }
> = {
  RUANGAI20: { type: "percent", value: 20, label: "Diskon 20%" },
  HEMAT25K: { type: "fixed", value: 25000, label: "Potongan Rp 25.000" },
};

function parseCookieArray<T>(raw: string | undefined): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function readDemoOrders(): Promise<OrderRecord[]> {
  const store = await cookies();
  return parseCookieArray<OrderRecord>(store.get(ORDERS_COOKIE)?.value);
}

export async function writeDemoOrders(orders: OrderRecord[]): Promise<void> {
  const store = await cookies();
  store.set(ORDERS_COOKIE, JSON.stringify(orders.slice(0, 15)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function readDemoRegistrations(): Promise<RegistrationRecord[]> {
  const store = await cookies();
  return parseCookieArray<RegistrationRecord>(store.get(REGS_COOKIE)?.value);
}

export async function writeDemoRegistrations(
  regs: RegistrationRecord[],
): Promise<void> {
  const store = await cookies();
  store.set(REGS_COOKIE, JSON.stringify(regs.slice(0, 15)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function generateDemoId(): string {
  return crypto.randomUUID();
}

export function generateInvoiceNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `INV-RAI-${datePart}-${suffix}`;
}

export function generateTicketCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `RAI-${year}-${suffix}`;
}

export function generateCertificateCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `CERT-RAI-${year}-${suffix}`;
}

export async function readDemoProfile(): Promise<DemoProfile> {
  const store = await cookies();
  const raw = store.get(PROFILE_COOKIE)?.value;
  if (!raw) return DEFAULT_DEMO_PROFILE;
  try {
    return { ...DEFAULT_DEMO_PROFILE, ...(JSON.parse(raw) as Partial<DemoProfile>) };
  } catch {
    return DEFAULT_DEMO_PROFILE;
  }
}

export async function writeDemoProfile(profile: DemoProfile): Promise<void> {
  const store = await cookies();
  store.set(PROFILE_COOKIE, JSON.stringify(profile), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function readDemoCertificates(): Promise<CertificateRecord[]> {
  const store = await cookies();
  return parseCookieArray<CertificateRecord>(store.get(CERTS_COOKIE)?.value);
}

export async function writeDemoCertificates(
  certs: CertificateRecord[],
): Promise<void> {
  const store = await cookies();
  store.set(CERTS_COOKIE, JSON.stringify(certs.slice(0, 15)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function readDemoFeedback(): Promise<EventFeedbackRecord[]> {
  const store = await cookies();
  return parseCookieArray<EventFeedbackRecord>(
    store.get(FEEDBACK_COOKIE)?.value,
  );
}

export async function writeDemoFeedback(
  items: EventFeedbackRecord[],
): Promise<void> {
  const store = await cookies();
  store.set(FEEDBACK_COOKIE, JSON.stringify(items.slice(0, 15)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function evaluateDemoVoucher(
  code: string,
  unitPrice: number,
): { code: string; discountAmount: number; totalAmount: number } {
  const clean = code.trim().toUpperCase();
  const rule = DEMO_VOUCHERS[clean];
  if (!rule) {
    throw new Error(
      "Kode voucher tidak valid. Coba RUANGAI20 atau HEMAT25K untuk simulasi.",
    );
  }
  const discountAmount =
    rule.type === "percent"
      ? Math.min(unitPrice, Math.floor((unitPrice * rule.value) / 100))
      : Math.min(unitPrice, rule.value);

  return {
    code: clean,
    discountAmount,
    totalAmount: Math.max(0, unitPrice - discountAmount),
  };
}
