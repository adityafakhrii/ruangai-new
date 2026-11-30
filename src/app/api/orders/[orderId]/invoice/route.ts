import { NextResponse } from "next/server";
import { readDemoOrders, readDemoProfile } from "@/lib/demo-store";
import { generateOrderInvoicePdf } from "@/lib/pdf/generators";
import { SAMPLE_EVENTS } from "@/lib/sample-events";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { EventRecord, EventTier, OrderRecord } from "@/types/database";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await context.params;

  let order: OrderRecord | null = null;
  let eventTitle = "Event RuangAI";
  let eventFormat: "online" | "offline" = "online";
  let eventDateIso = new Date().toISOString();
  let tierName = "Reguler";
  let participantName = "Peserta RuangAI";
  let participantEmail = "peserta@ruangai.id";

  if (!isSupabaseConfigured()) {
    const [orders, profile] = await Promise.all([
      readDemoOrders(),
      readDemoProfile(),
    ]);
    order = orders.find((o) => o.id === orderId) ?? null;
    if (!order) {
      return NextResponse.json(
        { error: "Invoice tidak ditemukan." },
        { status: 404 },
      );
    }

    const ev = SAMPLE_EVENTS.find((e) => e.id === order?.event_id);
    const tier = ev?.tiers?.find((t) => t.id === order?.tier_id);
    eventTitle = ev?.title ?? eventTitle;
    eventFormat = ev?.format ?? "online";
    eventDateIso = ev?.start_at ?? eventDateIso;
    tierName = tier?.name ?? tierName;
    participantName = profile.certificate_name || profile.full_name;
    participantEmail = profile.email;
  } else {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Silakan masuk untuk mengunduh invoice." },
        { status: 401 },
      );
    }

    const [{ data: orderRow }, { data: profile }] = await Promise.all([
      supabase
        .from("orders")
        .select(
          "*, event:events(title, format, start_at), tier:event_tiers(name)",
        )
        .eq("id", orderId)
        .eq("user_id", user.id)
        .single(),
      supabase
        .from("profiles")
        .select("full_name, certificate_name, email")
        .eq("id", user.id)
        .single(),
    ]);

    if (!orderRow) {
      return NextResponse.json(
        { error: "Invoice tidak ditemukan." },
        { status: 404 },
      );
    }

    order = orderRow as unknown as OrderRecord;
    const ev = orderRow.event as unknown as Pick<
      EventRecord,
      "title" | "format" | "start_at"
    > | null;
    const tier = orderRow.tier as unknown as Pick<EventTier, "name"> | null;

    eventTitle = ev?.title ?? eventTitle;
    eventFormat = ev?.format ?? "online";
    eventDateIso = ev?.start_at ?? eventDateIso;
    tierName = tier?.name ?? tierName;
    participantName =
      profile?.certificate_name ||
      profile?.full_name ||
      user.email ||
      participantName;
    participantEmail = profile?.email || user.email || participantEmail;
  }

  const pdfBytes = await generateOrderInvoicePdf({
    invoiceNumber: order.invoice_number,
    status: order.status,
    participantName,
    participantEmail,
    eventTitle,
    eventFormat,
    eventDateIso,
    tierName,
    unitPrice: order.unit_price,
    discountAmount: order.discount_amount,
    totalAmount: order.total_amount,
    paymentMethod: order.payment_method,
    createdAtIso: order.created_at,
    paidAtIso: order.paid_at,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Invoice-${order.invoice_number}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
