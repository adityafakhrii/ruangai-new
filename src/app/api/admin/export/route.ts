import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getAdminOrders, getAdminRegistrants } from "@/lib/admin";

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function GET(request: Request) {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (!profile || !["admin", "super_admin"].includes(profile.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") === "finance" ? "finance" : "registrations";
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (type === "finance") {
    const orders = await getAdminOrders();
    const header = [
      "Invoice",
      "Tanggal",
      "Peserta",
      "Email",
      "Event",
      "Format",
      "Paket",
      "Metode",
      "Harga Dasar (IDR)",
      "Diskon (IDR)",
      "Total Bersih (IDR)",
      "Status",
    ];
    const lines = [
      header.map(csvCell).join(","),
      ...orders.map((row) =>
        [
          row.order.invoice_number,
          row.order.created_at,
          row.participantName,
          row.participantEmail,
          row.eventTitle,
          row.eventFormat,
          row.tierName,
          row.order.payment_method ?? "-",
          row.order.unit_price,
          row.order.discount_amount,
          row.order.total_amount,
          row.order.status,
        ]
          .map(csvCell)
          .join(","),
      ),
    ];

    return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="RuangAI-Keuangan-${dateStamp}.csv"`,
      },
    });
  }

  const registrants = await getAdminRegistrants();
  const header = [
    "Kode Tiket",
    "Invoice",
    "Nama Peserta",
    "Email",
    "Event",
    "Format",
    "Paket",
    "Total Bayar (IDR)",
    "Status",
    "Waktu Check-in",
  ];
  const lines = [
    header.map(csvCell).join(","),
    ...registrants.map((row) =>
      [
        row.registration.ticket_code,
        row.invoiceNumber,
        row.participantName,
        row.participantEmail,
        row.eventTitle,
        row.eventFormat,
        row.tierName,
        row.amountPaid,
        row.registration.status,
        row.registration.checked_in_at ?? "Belum check-in",
      ]
        .map(csvCell)
        .join(","),
    ),
  ];

  return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="RuangAI-Pendaftar-${dateStamp}.csv"`,
    },
  });
}
