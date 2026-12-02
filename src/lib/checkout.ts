import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getEventBySlug } from "@/lib/events";
import { getAllAdminEvents } from "@/lib/admin";
import {
  DEMO_USER_ID,
  generateDemoId,
  generateInvoiceNumber,
  generateTicketCode,
  readDemoOrders,
  readDemoRegistrations,
  writeDemoOrders,
  writeDemoRegistrations,
} from "@/lib/demo-store";
import { evaluateDemoVoucherDynamic } from "@/lib/vouchers";
import { buildCodepolitanPaymentUrl } from "@/lib/external-payment";
import { readDemoProfile } from "@/lib/demo-store";
import {
  getPaymentProvider,
  type SimulatedPaymentMethod,
} from "@/lib/payments/provider";
import type {
  CheckoutOrderView,
  EventRecord,
  EventTier,
  OrderRecord,
  OrderStatus,
  RegistrationRecord,
} from "@/types/database";

export async function getCheckoutOrder(
  orderId: string,
): Promise<CheckoutOrderView | null> {
  if (!isSupabaseConfigured()) {
    const orders = await readDemoOrders();
    const order = orders.find((o) => o.id === orderId);
    if (!order) return null;

    // Sync expiry in demo mode if deadline passed
    if (order.status === "pending" && new Date(order.expires_at).getTime() <= Date.now()) {
      order.status = "expired";
    }

    const allEvents = await getAllAdminEvents();
    const event = allEvents.find((e) => e.id === order.event_id);
    const tier = event?.tiers?.find((t) => t.id === order.tier_id);
    if (!event || !tier) return null;

    const regs = await readDemoRegistrations();
    const reg = regs.find((r) => r.order_id === order.id);

    return {
      order,
      event,
      tier,
      registrationId: reg?.id ?? null,
      isDemoMode: true,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();

  if (orderError || !orderData) return null;

  const { data: eventData } = await supabase
    .from("events")
    .select(
      `
      id, slug, title, subtitle, description, category, format, status,
      banner_url, start_at, end_at, registration_closes_at, learning_points,
      speaker_name, speaker_role, speaker_avatar_url, meeting_platform,
      venue_name, venue_city, venue_address, maps_url, completed_at,
      tiers:event_tiers (*)
    `,
    )
    .eq("id", orderData.event_id)
    .single();

  if (!eventData) return null;

  const event = eventData as unknown as EventRecord;
  const tier = (event.tiers ?? []).find(
    (t: EventTier) => t.id === orderData.tier_id,
  );
  if (!tier) return null;

  const { data: regData } = await supabase
    .from("registrations")
    .select("id")
    .eq("order_id", orderData.id)
    .maybeSingle();

  return {
    order: orderData as OrderRecord,
    event,
    tier,
    registrationId: regData?.id ?? null,
    isDemoMode: false,
  };
}

export async function getParticipantRegistrations(): Promise<{
  registrations: Array<{
    registration: RegistrationRecord;
    event: EventRecord;
    tier: EventTier;
    order: OrderRecord | null;
  }>;
  pendingOrders: Array<{
    order: OrderRecord;
    event: EventRecord;
    tier: EventTier;
  }>;
  isDemoMode: boolean;
}> {
  if (!isSupabaseConfigured()) {
    const [orders, regs, allEvents] = await Promise.all([
      readDemoOrders(),
      readDemoRegistrations(),
      getAllAdminEvents(),
    ]);

    const registrations = regs
      .map((registration) => {
        const event = allEvents.find((e) => e.id === registration.event_id);
        const tier = event?.tiers?.find((t) => t.id === registration.tier_id);
        const order = orders.find((o) => o.id === registration.order_id) ?? null;
        if (!event || !tier) return null;
        return { registration, event, tier, order };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const regOrderIds = new Set(regs.map((r) => r.order_id));
    const pendingOrders = orders
      .filter(
        (o) =>
          o.status === "pending" &&
          !regOrderIds.has(o.id) &&
          new Date(o.expires_at).getTime() > Date.now(),
      )
      .map((order) => {
        const event = allEvents.find((e) => e.id === order.event_id);
        const tier = event?.tiers?.find((t) => t.id === order.tier_id);
        if (!event || !tier) return null;
        return { order, event, tier };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return { registrations, pendingOrders, isDemoMode: true };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { registrations: [], pendingOrders: [], isDemoMode: false };
  }

  const [{ data: regRows }, { data: pendingRows }] = await Promise.all([
    supabase
      .from("registrations")
      .select("*, event:events(*), tier:event_tiers(*), order:orders(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("*, event:events(*), tier:event_tiers(*)")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false }),
  ]);

  const registrations = (regRows ?? [])
    .filter((row) => row.event && row.tier)
    .map((row) => ({
      registration: row as unknown as RegistrationRecord,
      event: row.event as unknown as EventRecord,
      tier: row.tier as unknown as EventTier,
      order: (row.order ?? null) as unknown as OrderRecord | null,
    }));

  const pendingOrders = (pendingRows ?? [])
    .filter((row) => row.event && row.tier)
    .map((row) => ({
      order: row as unknown as OrderRecord,
      event: row.event as unknown as EventRecord,
      tier: row.tier as unknown as EventTier,
    }));

  return { registrations, pendingOrders, isDemoMode: false };
}

export async function createOrderForEvent(
  eventSlug: string,
  tierId: string,
): Promise<
  | { redirectTo: string; externalPaymentUrl?: string }
  | { error: string }
> {
  const event = await getEventBySlug(eventSlug);
  if (!event) {
    return { error: "Event tidak ditemukan." };
  }

  const tier = (event.tiers ?? []).find((t) => t.id === tierId);
  if (!tier) {
    return { error: "Paket tiket tidak valid." };
  }

  if (tier.quota - tier.seats_reserved <= 0) {
    return { error: "Kuota untuk paket tiket ini sudah penuh." };
  }

  if (!isSupabaseConfigured()) {
    const [orders, regs, profile] = await Promise.all([
      readDemoOrders(),
      readDemoRegistrations(),
      readDemoProfile(),
    ]);

    const existingConfirmed = regs.find(
      (r) => r.event_id === event.id && r.status === "confirmed",
    );
    if (existingConfirmed) {
      return { redirectTo: `/dashboard/events/${existingConfirmed.id}` };
    }

    const existingPendingAccess = regs.find(
      (r) => r.event_id === event.id && r.status === "pending_access",
    );
    if (existingPendingAccess) {
      return {
        redirectTo: `/dashboard/events/${existingPendingAccess.id}?awaiting_access=1`,
        externalPaymentUrl: buildCodepolitanPaymentUrl(profile),
      };
    }

    const orderId = generateDemoId();
    const invoiceNumber = generateInvoiceNumber();
    const nowIso = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60_000).toISOString();
    const isFree = tier.price === 0;

    const newOrder: OrderRecord = {
      id: orderId,
      invoice_number: invoiceNumber,
      user_id: DEMO_USER_ID,
      event_id: event.id,
      tier_id: tier.id,
      unit_price: tier.price,
      discount_amount: 0,
      total_amount: tier.price,
      voucher_code: null,
      payment_provider: isFree ? "free" : "codepolitan_payment",
      payment_method: isFree ? "free" : "external_codepolitan",
      provider_reference: null,
      status: isFree ? "paid" : "pending",
      expires_at: expiresAt,
      paid_at: isFree ? nowIso : null,
      created_at: nowIso,
    };

    await writeDemoOrders([newOrder, ...orders]);

    const regId = generateDemoId();
    const newReg: RegistrationRecord = {
      id: regId,
      ticket_code: generateTicketCode(),
      user_id: DEMO_USER_ID,
      event_id: event.id,
      tier_id: tier.id,
      order_id: orderId,
      status: isFree ? "confirmed" : "pending_access",
      access_code_used: null,
      checked_in_at: null,
      created_at: nowIso,
    };
    await writeDemoRegistrations([newReg, ...regs]);

    if (isFree) {
      return { redirectTo: `/dashboard/events/${regId}?welcome=1` };
    }

    return {
      redirectTo: `/dashboard/events/${regId}?awaiting_access=1`,
      externalPaymentUrl: buildCodepolitanPaymentUrl(profile),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const nextUrl = `/events/${eventSlug}?tier=${encodeURIComponent(tierId)}`;
    return { redirectTo: `/login?next=${encodeURIComponent(nextUrl)}` };
  }

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("full_name, email, whatsapp_number")
    .eq("id", user.id)
    .maybeSingle();

  const paymentUrl = buildCodepolitanPaymentUrl({
    full_name: profileRow?.full_name ?? user.user_metadata?.full_name ?? "",
    email: profileRow?.email ?? user.email ?? "",
    whatsapp_number: profileRow?.whatsapp_number ?? "",
  });

  const { data, error } = await supabase.rpc("reserve_event_seat", {
    p_user_id: user.id,
    p_event_id: event.id,
    p_tier_id: tier.id,
    p_payment_method: "external_codepolitan",
    p_voucher_code: null,
  });

  if (error || !data) {
    return {
      error: error?.message ?? "Gagal membuat pesanan. Silakan coba lagi.",
    };
  }

  const result = data as {
    status: string;
    order_id?: string;
    registration_id?: string;
  };

  if (
    (result.status === "confirmed_free" ||
      result.status === "already_registered") &&
    result.registration_id
  ) {
    return {
      redirectTo: `/dashboard/events/${result.registration_id}?welcome=1`,
    };
  }

  if (result.registration_id) {
    return {
      redirectTo: `/dashboard/events/${result.registration_id}?awaiting_access=1`,
      externalPaymentUrl: paymentUrl,
    };
  }

  if (result.order_id) {
    const regId = generateDemoId();
    const { data: insertedReg } = await supabase
      .from("registrations")
      .insert({
        id: regId,
        ticket_code: generateTicketCode(),
        user_id: user.id,
        event_id: event.id,
        tier_id: tier.id,
        order_id: result.order_id,
        status: "pending_access",
      })
      .select("id")
      .maybeSingle();

    return {
      redirectTo: `/dashboard/events/${insertedReg?.id ?? result.order_id}?awaiting_access=1`,
      externalPaymentUrl: paymentUrl,
    };
  }

  return { error: "Status pendaftaran tidak dikenali." };
}

export async function redeemEventAccessCode(
  registrationId: string,
  rawAccessCode: string,
): Promise<{ ok: true; ticketCode: string } | { error: string }> {
  const accessCode = rawAccessCode.trim().toUpperCase();
  if (accessCode.length < 4) {
    return {
      error: "Masukkan kode akses event minimal 4 karakter yang dikirim ke email kamu.",
    };
  }

  if (!isSupabaseConfigured()) {
    const [regs, orders] = await Promise.all([
      readDemoRegistrations(),
      readDemoOrders(),
    ]);
    const idx = regs.findIndex((r) => r.id === registrationId);
    if (idx === -1) {
      return { error: "Data pendaftaran event tidak ditemukan." };
    }

    const nowIso = new Date().toISOString();
    const current = regs[idx];
    regs[idx] = {
      ...current,
      status: "confirmed",
      access_code_used: accessCode,
    };
    await writeDemoRegistrations(regs);

    const orderIdx = orders.findIndex((o) => o.id === current.order_id);
    if (orderIdx !== -1 && orders[orderIdx].status !== "paid") {
      orders[orderIdx] = {
        ...orders[orderIdx],
        status: "paid",
        provider_reference: accessCode,
        paid_at: nowIso,
      };
      await writeDemoOrders(orders);
    }

    return { ok: true, ticketCode: current.ticket_code };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi login telah berakhir. Silakan masuk kembali." };

  const { data: regRow, error: regError } = await supabase
    .from("registrations")
    .update({ status: "confirmed" })
    .eq("id", registrationId)
    .eq("user_id", user.id)
    .select("ticket_code, order_id")
    .single();

  if (regError || !regRow) {
    return { error: regError?.message ?? "Gagal mengaktifkan kode akses event." };
  }

  if (regRow.order_id) {
    await supabase
      .from("orders")
      .update({
        status: "paid",
        provider_reference: accessCode,
        paid_at: new Date().toISOString(),
      })
      .eq("id", regRow.order_id)
      .eq("user_id", user.id);
  }

  return { ok: true, ticketCode: regRow.ticket_code };
}

export async function applyVoucherToCheckout(
  orderId: string,
  voucherCode: string,
): Promise<
  | {
      voucherCode: string;
      basePrice: number;
      discountAmount: number;
      totalAmount: number;
      usedOriginalPrice: boolean;
    }
  | { error: string }
> {
  if (!isSupabaseConfigured()) {
    const [orders, allEvents] = await Promise.all([
      readDemoOrders(),
      getAllAdminEvents(),
    ]);
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1 || orders[idx].status !== "pending") {
      return { error: "Pesanan tidak ditemukan atau sudah diproses." };
    }
    if (new Date(orders[idx].expires_at).getTime() <= Date.now()) {
      return { error: "Batas waktu pembayaran sudah habis." };
    }

    const event = allEvents.find((e) => e.id === orders[idx].event_id);
    const tier = event?.tiers?.find((t) => t.id === orders[idx].tier_id);
    const hasOriginalPrice = Boolean(
      tier?.original_price && tier.original_price > (tier.price ?? 0),
    );
    const voucherBasePrice = hasOriginalPrice
      ? (tier!.original_price as number)
      : (tier?.price ?? orders[idx].unit_price);

    try {
      const evaluated = await evaluateDemoVoucherDynamic(
        voucherCode,
        voucherBasePrice,
      );
      orders[idx] = {
        ...orders[idx],
        unit_price: voucherBasePrice,
        voucher_code: evaluated.code,
        discount_amount: evaluated.discountAmount,
        total_amount: evaluated.totalAmount,
      };
      await writeDemoOrders(orders);
      return {
        voucherCode: evaluated.code,
        basePrice: voucherBasePrice,
        discountAmount: evaluated.discountAmount,
        totalAmount: evaluated.totalAmount,
        usedOriginalPrice: hasOriginalPrice,
      };
    } catch (err) {
      return {
        error:
          err instanceof Error ? err.message : "Kode voucher tidak valid.",
      };
    }
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Silakan masuk kembali terlebih dahulu." };

  const { data, error } = await supabase.rpc("apply_voucher_to_order", {
    p_order_id: orderId,
    p_user_id: user.id,
    p_voucher_code: voucherCode,
  });

  if (error || !data) {
    return { error: error?.message ?? "Kode voucher tidak dapat digunakan." };
  }

  const res = data as {
    voucher_code: string;
    unit_price?: number;
    discount_amount: number;
    total_amount: number;
  };
  return {
    voucherCode: res.voucher_code,
    basePrice: res.unit_price ?? res.total_amount + res.discount_amount,
    discountAmount: res.discount_amount,
    totalAmount: res.total_amount,
    usedOriginalPrice: false,
  };
}

export async function settleCheckoutOrder(
  orderId: string,
  outcome: Extract<OrderStatus, "paid" | "failed" | "expired">,
  method: SimulatedPaymentMethod,
): Promise<
  | { status: OrderStatus; registrationId?: string }
  | { error: string }
> {
  const provider = getPaymentProvider();
  const confirmation = await provider.confirmOutcome(orderId, outcome);

  if (!isSupabaseConfigured()) {
    const orders = await readDemoOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) {
      return { error: "Pesanan tidak ditemukan." };
    }

    const order = orders[idx];
    if (order.status === "paid") {
      const regs = await readDemoRegistrations();
      const existing = regs.find((r) => r.order_id === order.id);
      return { status: "paid", registrationId: existing?.id };
    }

    if (order.status !== "pending") {
      return { status: order.status };
    }

    let finalOutcome = confirmation.status;
    if (
      finalOutcome === "paid" &&
      new Date(order.expires_at).getTime() <= Date.now()
    ) {
      finalOutcome = "expired";
    }

    orders[idx] = {
      ...order,
      status: finalOutcome,
      payment_method: method,
      provider_reference: confirmation.providerReference,
      paid_at: finalOutcome === "paid" ? confirmation.processedAt : null,
    };
    await writeDemoOrders(orders);

    if (finalOutcome === "paid") {
      const regs = await readDemoRegistrations();
      const regId = generateDemoId();
      const newReg: RegistrationRecord = {
        id: regId,
        ticket_code: generateTicketCode(),
        user_id: DEMO_USER_ID,
        event_id: order.event_id,
        tier_id: order.tier_id,
        order_id: order.id,
        status: "confirmed",
        checked_in_at: null,
        created_at: confirmation.processedAt,
      };
      await writeDemoRegistrations([newReg, ...regs]);
      return { status: "paid", registrationId: regId };
    }

    return { status: finalOutcome };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi login telah berakhir." };

  const { data, error } = await supabase.rpc("process_order_outcome", {
    p_order_id: orderId,
    p_user_id: user.id,
    p_outcome: confirmation.status,
    p_payment_method: method,
    p_provider_reference: confirmation.providerReference,
  });

  if (error || !data) {
    return {
      error: error?.message ?? "Gagal memproses status pembayaran.",
    };
  }

  const res = data as { status: OrderStatus; registration_id?: string };
  return { status: res.status, registrationId: res.registration_id };
}
