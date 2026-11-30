"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, Clock } from "lucide-react";
import { formatEventDate, formatEventTime, formatRupiah } from "@/lib/format";
import type {
  EventRecord,
  EventTier,
  OrderRecord,
  RegistrationRecord,
} from "@/types/database";

export interface DashboardRegItem {
  registration: RegistrationRecord;
  event: EventRecord;
  tier: EventTier;
  hasCertificate: boolean;
}

export interface DashboardPendingItem {
  order: OrderRecord;
  event: EventRecord;
  tier: EventTier;
}

type BoardTab = "all" | "upcoming" | "pending" | "completed";

export function ParticipantEventsBoard({
  registrations,
  pendingOrders,
}: {
  registrations: DashboardRegItem[];
  pendingOrders: DashboardPendingItem[];
}) {
  const [tab, setTab] = useState<BoardTab>("all");

  const upcomingRegs = registrations.filter(
    (item) => item.event.status !== "completed" && !item.hasCertificate,
  );
  const completedRegs = registrations.filter(
    (item) => item.event.status === "completed" || item.hasCertificate,
  );

  const showPending = tab === "all" || tab === "pending";
  const visibleRegs =
    tab === "upcoming"
      ? upcomingRegs
      : tab === "completed"
        ? completedRegs
        : tab === "all"
          ? registrations
          : [];

  const tabs: Array<{ id: BoardTab; label: string; count: number }> = [
    {
      id: "all",
      label: "Semua",
      count: registrations.length + pendingOrders.length,
    },
    { id: "upcoming", label: "Akan datang", count: upcomingRegs.length },
    { id: "pending", label: "Menunggu bayar", count: pendingOrders.length },
    { id: "completed", label: "Selesai", count: completedRegs.length },
  ];

  const isEmpty =
    visibleRegs.length === 0 && (!showPending || pendingOrders.length === 0);

  return (
    <section className="mt-8">
      <div
        role="tablist"
        aria-label="Filter status event saya"
        className="flex overflow-x-auto border-b border-[#e6e3db]"
      >
        {tabs.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(item.id)}
              className={`relative flex-none whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors duration-150 ${
                selected
                  ? "text-cerulean-deep after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-cerulean-deep"
                  : "text-slate-body hover:text-charcoal-ink"
              }`}
            >
              <span>{item.label}</span>
              <span className="ml-1.5 tabular-nums text-xs text-slate-body">
                ({item.count})
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-5">
        {showPending && pendingOrders.length > 0 ? (
          <div className="divide-y divide-whisper-border rounded-lg border border-[#e6e3db] bg-pure-white">
            {pendingOrders.map(({ order, event, tier }) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-status-warning">
                    <Clock
                      className="h-3.5 w-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Menunggu pembayaran · {order.invoice_number}</span>
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-charcoal-ink">
                    {event.title}
                  </h2>
                  <p className="mt-0.5 tabular-nums text-sm text-slate-body">
                    Paket {tier.name} · {formatRupiah(order.total_amount)}
                  </p>
                </div>

                <Link
                  href={`/checkout/${order.id}`}
                  className="inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-vibrant-tangerine px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
                >
                  <span>Lanjutkan bayar</span>
                  <ArrowRight
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            ))}
          </div>
        ) : null}

        {visibleRegs.length > 0 ? (
          <div className="divide-y divide-whisper-border rounded-lg border border-[#e6e3db] bg-pure-white">
            {visibleRegs.map(({ registration, event, tier, hasCertificate }) => {
              const isOnline = event.format === "online";
              return (
                <div
                  key={registration.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-body">
                      <span className="inline-flex items-center gap-1.5 font-medium text-charcoal-ink">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${
                            isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                          }`}
                        />
                        {isOnline ? "Online" : "Offline"}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-medium text-status-success">
                        Tiket {registration.ticket_code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Paket {tier.name}</span>
                      {hasCertificate ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-cerulean-deep">
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            Sertifikat siap
                          </span>
                        </>
                      ) : null}
                    </div>

                    <h2 className="mt-1 text-base font-semibold text-charcoal-ink">
                      {event.title}
                    </h2>
                    <p className="mt-0.5 tabular-nums text-sm text-slate-body">
                      {formatEventDate(event.start_at)} ·{" "}
                      {formatEventTime(event.start_at)}
                    </p>
                  </div>

                  <Link
                    href={`/dashboard/events/${registration.id}`}
                    className="inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-sm bg-cerulean-deep px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
                  >
                    <span>Buka ruang event</span>
                    <ArrowRight
                      className="h-4 w-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              );
            })}
          </div>
        ) : null}

        {isEmpty ? (
          <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-8 text-center">
            <h2 className="text-base font-semibold text-charcoal-ink">
              Tidak ada event pada kategori ini
            </h2>
            <p className="mx-auto mt-1.5 max-w-[48ch] text-sm text-slate-body">
              Jelajahi katalog untuk menemukan webinar, bootcamp, AI Update, atau workshop tatap muka RuangAI berikutnya.
            </p>
            <Link
              href="/events"
              className="mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
            >
              <span>Jelajahi katalog event</span>
              <ArrowRight
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
