"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  applyVoucherToCheckout,
  createOrderForEvent,
  redeemEventAccessCode,
  settleCheckoutOrder,
} from "@/lib/checkout";
import type { SimulatedPaymentMethod } from "@/lib/payments/provider";

const StartCheckoutSchema = z.object({
  eventSlug: z.string().min(1),
  tierId: z.string().min(1),
});

const VoucherSchema = z.object({
  orderId: z.string().min(1),
  voucherCode: z.string().trim().min(2, "Masukkan minimal 2 karakter kode voucher.").max(32),
});

const SettleSchema = z.object({
  orderId: z.string().min(1),
  outcome: z.enum(["paid", "failed", "expired"]),
  method: z.enum(["qris", "va_bca", "va_mandiri", "va_bni", "ewallet_gopay"]),
});

export async function startCheckoutAction(input: {
  eventSlug: string;
  tierId: string;
}): Promise<{ redirectTo?: string; externalPaymentUrl?: string; error?: string }> {
  const parsed = StartCheckoutSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Data pendaftaran tidak valid." };
  }

  const result = await createOrderForEvent(
    parsed.data.eventSlug,
    parsed.data.tierId,
  );

  if ("error" in result) {
    return { error: result.error };
  }

  revalidatePath("/dashboard");
  return {
    redirectTo: result.redirectTo,
    externalPaymentUrl: result.externalPaymentUrl,
  };
}

const AccessCodeSchema = z.object({
  registrationId: z.string().min(1),
  accessCode: z
    .string()
    .trim()
    .min(4, "Masukkan kode akses event minimal 4 karakter dari email kamu.")
    .max(64),
});

export async function redeemEventAccessCodeAction(input: {
  registrationId: string;
  accessCode: string;
}): Promise<{ ok?: true; ticketCode?: string; error?: string }> {
  const parsed = AccessCodeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Kode akses event belum valid.",
    };
  }

  const result = await redeemEventAccessCode(
    parsed.data.registrationId,
    parsed.data.accessCode,
  );

  if ("error" in result) {
    return { error: result.error };
  }

  revalidatePath(`/dashboard/events/${parsed.data.registrationId}`);
  revalidatePath("/dashboard");
  return { ok: true, ticketCode: result.ticketCode };
}

export async function applyVoucherAction(input: {
  orderId: string;
  voucherCode: string;
}): Promise<
  | {
      voucherCode: string;
      basePrice: number;
      discountAmount: number;
      totalAmount: number;
      usedOriginalPrice: boolean;
    }
  | { error: string }
> {
  const parsed = VoucherSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Kode voucher tidak valid.",
    };
  }

  const result = await applyVoucherToCheckout(
    parsed.data.orderId,
    parsed.data.voucherCode,
  );

  if (!("error" in result)) {
    revalidatePath(`/checkout/${parsed.data.orderId}`);
  }
  return result;
}

export async function settleCheckoutAction(input: {
  orderId: string;
  outcome: "paid" | "failed" | "expired";
  method: SimulatedPaymentMethod;
}): Promise<{ status?: string; error?: string }> {
  const parsed = SettleSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Parameter simulasi pembayaran tidak valid." };
  }

  const result = await settleCheckoutOrder(
    parsed.data.orderId,
    parsed.data.outcome,
    parsed.data.method,
  );

  if ("error" in result) {
    return { error: result.error };
  }

  revalidatePath(`/checkout/${parsed.data.orderId}`);
  revalidatePath("/dashboard");

  if (result.status === "paid" && result.registrationId) {
    redirect(`/dashboard/events/${result.registrationId}?welcome=1`);
  }

  return { status: result.status };
}
