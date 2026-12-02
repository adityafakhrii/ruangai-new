import type { Metadata } from "next";
import Link from "next/link";
import { Download, ExternalLink } from "lucide-react";
import { getParticipantRegistrations } from "@/lib/checkout";
import { readDemoOrders } from "@/lib/demo-store";
import { SAMPLE_EVENTS } from "@/lib/sample-events";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { formatEventDate, formatRupiah } from "@/lib/format";
import type { EventRecord, EventTier, OrderRecord } from "@/types/database";

export const metadata: Metadata = {
  title: "Riwayat Transaksi | Dashboard Peserta",
  description: "Daftar transaksi pendaftaran, detail event, dan unduhan invoice RuangAI.",
};

async function getAllOrdersForParticipant(): Promise<
  Array<{
    order: OrderRecord;
    eventTitle: string;
    eventSlug: string;
    tierName: string;
  }>
> {
  if (!isSupabaseConfigured()) {
    const orders = await readDemoOrders();
    return orders.map((order) => {
      const ev = SAMPLE_EVENTS.find((e) => e.id === order.event_id);
      const tier = ev?.tiers?.find((t) => t.id === order.tier_id);
      return {
        order,
        eventTitle: ev?.title ?? "Event RuangAI",
        eventSlug: ev?.slug ?? "",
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
    .select("*, event:events(title, slug), tier:event_tiers(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => {
    const ev = row.event as unknown as Pick<
      EventRecord,
      "title" | "slug"
    > | null;
    return {
      order: row as unknown as OrderRecord,
      eventTitle: ev?.title ?? "Event RuangAI",
      eventSlug: ev?.slug ?? "",
      tierName:
        (row.tier as unknown as Pick<EventTier, "name"> | null)?.name ??
        "Reguler",
    };
  });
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
        Daftar pendaftaran event, akses detail kelas, dan unduhan bukti pembayaran PDF kamu.
      </p>

      {rows.length > 0 ? (
        <>
          {/* Mobile Card List (< md) */}
          <div className="mt-6 space-y-3.5 md:hidden">
            {rows.map(({ order, eventTitle, eventSlug, tierName }) => {
              const badge = STATUS_STYLE[order.status] ?? {
                label: order.status,
                className: "bg-[#f3f4f6] text-slate-body",
              };
              const regId = regByOrderId.get(order.id);
              const eventHref = regId
                ? `/dashboard/events/${regId}`
                : eventSlug
                  ? `/events/${eventSlug}`
                  : "/events";

              return (
                <article
                  key={order.id}
                  className="rounded-xl border border-[#e6e3db] bg-pure-white p-4 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={eventHref}
                        className="block text-sm font-bold leading-snug text-charcoal-ink transition-colors hover:text-cerulean-deep"
                      >
                        {eventTitle}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-body">
                        Paket {tierName}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <dl className="mt-3.5 flex items-center justify-between gap-3 border-y border-whisper-border py-2.5 text-xs">
                    <div>
                      <dt className="text-slate-body">Tanggal</dt>
                      <dd className="mt-0.5 font-medium text-charcoal-ink">
                        {formatEventDate(order.created_at)}
                      </dd>
                    </div>
                    <div className="text-right">
                      <dt className="text-slate-body">Total</dt>
                      <dd className="mt-0.5 tabular-nums text-sm font-bold text-charcoal-ink">
                        {formatRupiah(order.total_amount)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    {order.status === "pending" ? (
                      <Link
                        href={`/checkout/${order.id}`}
                        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-vibrant-tangerine px-4 py-2 text-xs font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
                      >
                        <span>Lanjutkan bayar</span>
                      </Link>
                    ) : (
                      <Link
                        href={eventHref}
                        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-cerulean-deep px-4 py-2 text-xs font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
                      >
                        <span>Lihat event</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}

                    <a
                      href={`/api/orders/${order.id}/invoice`}
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#dce1e7] bg-pure-white px-4 py-2 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unduh Invoice</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="mt-8 hidden overflow-x-auto rounded-lg border border-[#e6e3db] bg-pure-white md:block">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">
              Daftar riwayat transaksi peserta
            </caption>
            <thead>
              <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
                <th scope="col" className="px-5 py-3.5">
                  Event & paket
                </th>
                <th scope="col" className="whitespace-nowrap px-5 py-3.5">
                  Tanggal
                </th>
                <th scope="col" className="whitespace-nowrap px-5 py-3.5 text-right">
                  Total
                </th>
                <th scope="col" className="whitespace-nowrap px-5 py-3.5">
                  Status
                </th>
                <th scope="col" className="whitespace-nowrap px-5 py-3.5 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-whisper-border">
              {rows.map(({ order, eventTitle, eventSlug, tierName }) => {
                const badge = STATUS_STYLE[order.status] ?? {
                  label: order.status,
                  className: "bg-[#f3f4f6] text-slate-body",
                };
                const regId = regByOrderId.get(order.id);
                const eventHref = regId
                  ? `/dashboard/events/${regId}`
                  : eventSlug
                    ? `/events/${eventSlug}`
                    : "/events";

                return (
                  <tr key={order.id} className="hover:bg-[#fcfbf9]">
                    <td className="px-5 py-4">
                      <Link
                        href={eventHref}
                        className="block font-medium text-charcoal-ink transition-colors hover:text-cerulean-deep"
                      >
                        {eventTitle}
                      </Link>
                      <span className="text-xs text-slate-body">
                        Paket {tierName}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-body">
                      {formatEventDate(order.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums font-semibold text-charcoal-ink">
                      {formatRupiah(order.total_amount)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-3">
                        {order.status === "pending" ? (
                          <Link
                            href={`/checkout/${order.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-tangerine-deep hover:underline"
                          >
                            <span>Lanjutkan bayar</span>
                          </Link>
                        ) : (
                          <Link
                            href={eventHref}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-cerulean-deep hover:underline"
                          >
                            <span>Lihat event</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )}

                        <a
                          href={`/api/orders/${order.id}/invoice`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-3 py-1.5 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Invoice</span>
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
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
