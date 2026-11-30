import type { Metadata } from "next";
import Link from "next/link";
import { getParticipantRegistrations } from "@/lib/checkout";
import { readDemoOrders } from "@/lib/demo-store";
import { SAMPLE_EVENTS } from "@/lib/sample-events";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { formatEventDate, formatRupiah } from "@/lib/format";
import type { EventRecord, EventTier, OrderRecord } from "@/types/database";

export const metadata: Metadata = {
  title: "Riwayat Transaksi | Dashboard Peserta",
  description: "Daftar invoice dan status pembayaran pendaftaran event RuangAI.",
};

async function getAllOrdersForParticipant(): Promise<
  Array<{ order: OrderRecord; eventTitle: string; tierName: string }>
> {
  if (!isSupabaseConfigured()) {
    const orders = await readDemoOrders();
    return orders.map((order) => {
      const ev = SAMPLE_EVENTS.find((e) => e.id === order.event_id);
      const tier = ev?.tiers?.find((t) => t.id === order.tier_id);
      return {
        order,
        eventTitle: ev?.title ?? "Event RuangAI",
        tierName: tier?.name ?? "Reguler",
      };
    });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("orders")
    .select("*, event:events(title), tier:event_tiers(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => ({
    order: row as unknown as OrderRecord,
    eventTitle: (row.event as unknown as Pick<EventRecord, "title"> | null)?.title ?? "Event RuangAI",
    tierName: (row.tier as unknown as Pick<EventTier, "name"> | null)?.name ?? "Reguler",
  }));
}

const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  paid: {
    label: "Lunas",
    className: "bg-status-success-bg text-status-success",
  },
  pending: {
    label: "Menunggu bayar",
    className: "bg-status-warning-bg text-status-warning",
  },
  failed: {
    label: "Gagal",
    className: "bg-status-danger-bg text-status-danger",
  },
  expired: {
    label: "Kedaluwarsa",
    className: "bg-status-danger-bg text-status-danger",
  },
  refunded: {
    label: "Dikembalikan",
    className: "bg-[#f3f4f6] text-slate-body",
  },
};

export default async function ParticipantTransactionsPage() {
  const [rows, { registrations }] = await Promise.all([
    getAllOrdersForParticipant(),
    getParticipantRegistrations(),
  ]);

  const regByOrderId = new Map(
    registrations.map((r) => [r.registration.order_id, r.registration.id]),
  );

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
        Riwayat transaksi
      </h1>
      <p className="mt-1.5 text-sm text-slate-body">
        Catatan invoice pendaftaran dan status pembayaran seluruh event kamu.
      </p>

      {rows.length > 0 ? (
        <div className="mt-8 overflow-x-auto rounded-lg border border-[#e6e3db] bg-pure-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <caption className="sr-only">
              Daftar riwayat transaksi peserta
            </caption>
            <thead>
              <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
                <th scope="col" className="px-5 py-3.5">
                  Invoice
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Event & paket
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Tanggal
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Total
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-whisper-border">
              {rows.map(({ order, eventTitle, tierName }) => {
                const badge = STATUS_STYLE[order.status] ?? {
                  label: order.status,
                  className: "bg-[#f3f4f6] text-slate-body",
                };
                const regId = regByOrderId.get(order.id);
                return (
                  <tr key={order.id} className="hover:bg-[#fcfbf9]">
                    <td className="px-5 py-4 tabular-nums font-medium text-charcoal-ink">
                      {order.invoice_number}
                    </td>
                    <td className="px-5 py-4">
                      <span className="block font-medium text-charcoal-ink">
                        {eventTitle}
                      </span>
                      <span className="text-xs text-slate-body">
                        Paket {tierName}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-body">
                      {formatEventDate(order.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums font-semibold text-charcoal-ink">
                      {formatRupiah(order.total_amount)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {order.status === "pending" ? (
                        <Link
                          href={`/checkout/${order.id}`}
                          className="text-sm font-semibold text-tangerine-deep hover:underline"
                        >
                          Bayar
                        </Link>
                      ) : regId ? (
                        <Link
                          href={`/dashboard/events/${regId}`}
                          className="text-sm font-semibold text-cerulean-deep hover:underline"
                        >
                          Ruang event
                        </Link>
                      ) : (
                        <span className="text-xs text-cool-stone">Selesai</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-8 rounded-lg border border-[#e6e3db] bg-pure-white p-8 text-center">
          <h2 className="text-base font-semibold text-charcoal-ink">
            Belum ada riwayat transaksi
          </h2>
          <p className="mt-1.5 text-sm text-slate-body">
            Setiap pendaftaran event gratis maupun berbayar akan tercatat di halaman ini.
          </p>
        </div>
      )}
    </div>
  );
}
