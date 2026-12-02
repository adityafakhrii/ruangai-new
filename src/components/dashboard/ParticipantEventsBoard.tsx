"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Clock, ExternalLink, KeyRound, Radio } from "lucide-react";
import { getEventBannerUrl } from "@/lib/event-utils";
import { formatEventDate, formatEventTime, formatRupiah } from "@/lib/format";
import type {
  AiUpdateRecord,
  AiUpdateRegistrationRecord,
} from "@/lib/ai-update-types";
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

export interface DashboardAiUpdateItem {
  registration: AiUpdateRegistrationRecord;
  aiUpdate: AiUpdateRecord;
}

type BoardTab = "all" | "upcoming" | "pending" | "completed" | "ai_update";

export function ParticipantEventsBoard({
  registrations,
  pendingOrders,
  aiUpdates = [],
}: {
  registrations: DashboardRegItem[];
  pendingOrders: DashboardPendingItem[];
  aiUpdates?: DashboardAiUpdateItem[];
}) {
  const [tab, setTab] = useState<BoardTab>("all");

  const pendingAccessRegs = registrations.filter(
    (item) => item.registration.status === "pending_access",
  );
  const confirmedRegs = registrations.filter(
    (item) => item.registration.status !== "pending_access",
  );
  const upcomingRegs = confirmedRegs.filter(
    (item) => item.event.status !== "completed" && !item.hasCertificate,
  );
  const completedRegs = confirmedRegs.filter(
    (item) => item.event.status === "completed" || item.hasCertificate,
  );

  const upcomingAiUpdates = aiUpdates.filter(
    (item) => item.aiUpdate.status === "published",
  );
  const completedAiUpdates = aiUpdates.filter(
    (item) => item.aiUpdate.status === "completed",
  );

  const showPending = tab === "all" || tab === "pending";
  const visibleRegs =
    tab === "upcoming"
      ? upcomingRegs
      : tab === "completed"
        ? completedRegs
        : tab === "pending"
          ? pendingAccessRegs
          : tab === "all"
            ? [...pendingAccessRegs, ...confirmedRegs]
            : [];

  const visibleAiUpdates =
    tab === "ai_update" || tab === "all"
      ? aiUpdates
      : tab === "upcoming"
        ? upcomingAiUpdates
        : tab === "completed"
          ? completedAiUpdates
          : [];

  const tabs: Array<{ id: BoardTab; label: string; count: number }> = [
    {
      id: "all",
      label: "Semua",
      count: registrations.length + pendingOrders.length + aiUpdates.length,
    },
    {
      id: "upcoming",
      label: "Akan datang",
      count: upcomingRegs.length + upcomingAiUpdates.length,
    },
    {
      id: "ai_update",
      label: "AI Update",
      count: aiUpdates.length,
    },
    {
      id: "pending",
      label: "Menunggu kode akses",
      count: pendingAccessRegs.length + pendingOrders.length,
    },
    {
      id: "completed",
      label: "Selesai",
      count: completedRegs.length + completedAiUpdates.length,
    },
  ];

  const isEmpty =
    visibleRegs.length === 0 &&
    visibleAiUpdates.length === 0 &&
    (!showPending || pendingOrders.length === 0);

  return (
    <section className="mt-5">
      <div className="-mx-1 overflow-x-auto px-1 pb-1 no-scrollbar">
        <div
          role="tablist"
          aria-label="Filter status event saya"
          className="inline-flex min-w-max flex-nowrap gap-1.5 rounded-full border border-[#dcdad2] bg-pure-white p-1.5 shadow-[0_2px_10px_rgba(34,44,52,0.05)]"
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
                className={`inline-flex min-h-10 flex-none cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors duration-150 ${
                  selected
                    ? "bg-cerulean-deep font-semibold text-pure-white shadow-sm"
                    : "font-medium text-charcoal-ink hover:bg-warm-alabaster"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                    selected
                      ? "bg-pure-white/20 text-pure-white"
                      : item.id === "pending" && item.count > 0
                        ? "bg-soft-apricot text-tangerine-deep"
                        : "border border-[#e6e3db] bg-warm-alabaster text-charcoal-ink"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {showPending && pendingOrders.length > 0 ? (
          <div className="divide-y divide-whisper-border rounded-xl border border-status-warning/35 bg-[#fffcf8] shadow-[0_6px_20px_rgba(249,110,43,0.06)]">
            {pendingOrders.map(({ order, event, tier }) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  <Link
                    href={`/checkout/${order.id}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative hidden aspect-[16/9] w-28 shrink-0 overflow-hidden rounded-lg border border-[#e3e0d8] bg-soft-mist/40 sm:block"
                  >
                    <Image
                      src={getEventBannerUrl(event)}
                      alt={event.title}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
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
                </div>

                <Link
                  href={`/checkout/${order.id}`}
                  className="inline-flex min-h-11 shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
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
          <div className="divide-y divide-whisper-border rounded-xl border border-[#dcdad2] bg-pure-white shadow-[0_6px_20px_rgba(34,44,52,0.05)]">
            {visibleRegs.map(({ registration, event, tier, hasCertificate }) => {
              const isOnline = event.format === "online";
              const isPendingAccess = registration.status === "pending_access";
              return (
                <div
                  key={registration.id}
                  className={`flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center ${
                    isPendingAccess ? "bg-[#fffaf5]" : ""
                  }`}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
                    <Link
                      href={`/dashboard/events/${registration.id}`}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl border border-[#e3e0d8] bg-soft-mist/40 sm:w-36"
                    >
                      <Image
                        src={getEventBannerUrl(event)}
                        alt={event.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 144px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-body">
                        <span className="inline-flex items-center gap-1.5 font-medium text-charcoal-ink">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${
                              isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                            }`}
                          />
                          {isOnline ? "Online" : "Offline"}
                        </span>
                        {isPendingAccess ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-soft-apricot px-2.5 py-0.5 font-bold text-tangerine-deep">
                            <KeyRound className="h-3 w-3" aria-hidden="true" />
                            Menunggu kode akses
                          </span>
                        ) : (
                          <span className="rounded-full bg-status-success-bg px-2 py-0.5 tabular-nums font-medium text-status-success">
                            Tiket {registration.ticket_code}
                          </span>
                        )}
                        <span className="rounded-full bg-warm-alabaster px-2 py-0.5 text-slate-body">
                          Paket {tier.name}
                        </span>
                        {!isPendingAccess && hasCertificate ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-cerulean-deep">
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            Sertifikat siap
                          </span>
                        ) : null}
                      </div>

                      <h2 className="mt-1.5 text-base font-semibold text-charcoal-ink">
                        <Link
                          href={`/dashboard/events/${registration.id}`}
                          className="transition-colors hover:text-cerulean-deep"
                        >
                          {event.title}
                        </Link>
                      </h2>
                      <p className="mt-0.5 tabular-nums text-sm text-slate-body">
                        {isPendingAccess
                          ? "Periksa email setelah pembayaran berhasil untuk mengaktifkan akses event."
                          : `${formatEventDate(event.start_at)} · ${formatEventTime(event.start_at)}`}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/dashboard/events/${registration.id}`}
                    className={`inline-flex min-h-11 shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold text-pure-white transition-colors ${
                      isPendingAccess
                        ? "bg-vibrant-tangerine hover:bg-tangerine-deep"
                        : "bg-cerulean-deep hover:bg-charcoal-ink"
                    }`}
                  >
                    <span>
                      {isPendingAccess ? "Masukkan kode akses" : "Buka ruang event"}
                    </span>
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

        {visibleAiUpdates.length > 0 ? (
          <div className="divide-y divide-whisper-border rounded-xl border border-[#dcdad2] bg-pure-white shadow-[0_6px_20px_rgba(34,44,52,0.05)]">
            {visibleAiUpdates.map(({ registration, aiUpdate }) => {
              const isCompleted = aiUpdate.status === "completed";
              return (
                <div
                  key={registration.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
                    <a
                      href={aiUpdate.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={-1}
                      aria-hidden="true"
                      className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl border border-[#e3e0d8] bg-soft-mist/40 sm:w-36"
                    >
                      <Image
                        src={
                          aiUpdate.banner_url ||
                          "/images/events/poster-ai-update.jpg"
                        }
                        alt={aiUpdate.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 144px"
                        className="object-cover"
                      />
                    </a>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-body">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-cerulean-deep">
                          <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>AI Update · YouTube Live</span>
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-semibold ${
                            isCompleted
                              ? "bg-[#eef2f6] text-charcoal-ink"
                              : "bg-status-success-bg text-status-success"
                          }`}
                        >
                          {isCompleted ? "Event Selesai" : "Terdaftar"}
                        </span>
                        <span className="rounded-full bg-status-success-bg px-2 py-0.5 font-semibold text-status-success">
                          Gratis
                        </span>
                      </div>

                      <h2 className="mt-1.5 text-base font-semibold text-charcoal-ink">
                        <a
                          href={aiUpdate.youtube_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition-colors hover:text-cerulean-deep"
                        >
                          {aiUpdate.title}
                        </a>
                      </h2>
                      <p className="mt-0.5 tabular-nums text-sm text-slate-body">
                        {formatEventDate(aiUpdate.start_at)} ·{" "}
                        {formatEventTime(aiUpdate.start_at)}
                      </p>
                    </div>
                  </div>

                  <a
                    href={aiUpdate.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold text-pure-white transition-colors ${
                      isCompleted
                        ? "bg-cerulean-deep hover:bg-charcoal-ink"
                        : "bg-vibrant-tangerine hover:bg-tangerine-deep"
                    }`}
                  >
                    <span>
                      {isCompleted
                        ? "Lihat Rekaman di YouTube"
                        : "Tonton di YouTube"}
                    </span>
                    <ExternalLink
                      className="h-4 w-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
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
              Jelajahi jadwal untuk menemukan webinar, bootcamp, AI Update, atau workshop tatap muka RuangAI berikutnya.
            </p>
            <Link
              href="/events"
              className="mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
            >
              <span>Jelajahi jadwal event</span>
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
