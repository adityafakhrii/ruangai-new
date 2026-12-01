import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const ADMIN_VOUCHERS_COOKIE = "ruangai_mvp_vouchers";

export interface AdminVoucherRecord {
  id: string;
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  max_uses: number | null;
  used_count: number;
  is_active: boolean;
  created_at: string;
}

const DEFAULT_DEMO_VOUCHERS: AdminVoucherRecord[] = [
  {
    id: "vch-demo-ruangai20",
    code: "RUANGAI20",
    discount_type: "percent",
    discount_value: 20,
    max_uses: 200,
    used_count: 14,
    is_active: true,
    created_at: "2026-11-01T00:00:00.000Z",
  },
  {
    id: "vch-demo-hemat25k",
    code: "HEMAT25K",
    discount_type: "fixed",
    discount_value: 25000,
    max_uses: 100,
    used_count: 6,
    is_active: true,
    created_at: "2026-11-05T00:00:00.000Z",
  },
];

export async function readDemoVouchers(): Promise<AdminVoucherRecord[]> {
  const store = await cookies();
  const raw = store.get(ADMIN_VOUCHERS_COOKIE)?.value;
  if (!raw) return DEFAULT_DEMO_VOUCHERS;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as AdminVoucherRecord[])
      : DEFAULT_DEMO_VOUCHERS;
  } catch {
    return DEFAULT_DEMO_VOUCHERS;
  }
}

export async function writeDemoVouchers(
  vouchers: AdminVoucherRecord[],
): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_VOUCHERS_COOKIE, JSON.stringify(vouchers.slice(0, 25)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getAdminVouchers(): Promise<AdminVoucherRecord[]> {
  if (!isSupabaseConfigured()) {
    return readDemoVouchers();
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("vouchers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data.map((row) => ({
      id: String(row.id),
      code: String(row.code),
      discount_type:
        row.discount_type === "fixed" ? ("fixed" as const) : ("percent" as const),
      discount_value: Number(row.discount_value ?? 0),
      max_uses: row.max_uses != null ? Number(row.max_uses) : null,
      used_count: Number(row.used_count ?? 0),
      is_active: Boolean(row.is_active ?? true),
      created_at: String(row.created_at ?? new Date().toISOString()),
    }));
  } catch {
    return [];
  }
}

export async function evaluateDemoVoucherDynamic(
  rawCode: string,
  unitPrice: number,
): Promise<{ code: string; discountAmount: number; totalAmount: number }> {
  const clean = rawCode.trim().toUpperCase();
  const vouchers = await readDemoVouchers();
  const found = vouchers.find((v) => v.code.toUpperCase() === clean);

  if (!found || !found.is_active) {
    throw new Error(
      "Kode voucher tidak ditemukan atau sudah tidak aktif.",
    );
  }

  if (found.max_uses !== null && found.used_count >= found.max_uses) {
    throw new Error("Kuota pemakaian voucher ini sudah habis.");
  }

  const discountAmount =
    found.discount_type === "percent"
      ? Math.min(unitPrice, Math.floor((unitPrice * found.discount_value) / 100))
      : Math.min(unitPrice, found.discount_value);

  return {
    code: found.code.toUpperCase(),
    discountAmount,
    totalAmount: Math.max(0, unitPrice - discountAmount),
  };
}
