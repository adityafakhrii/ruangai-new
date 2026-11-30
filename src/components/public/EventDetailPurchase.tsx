"use client";

import { useState, useTransition } from "react";
import {
  ArrowRight,
  Award,
  Check,
  FileText,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";
import { startCheckoutAction } from "@/app/actions/checkout";
import { formatEventDate, formatEventTime, formatRupiah } from "@/lib/format";
import type { EventRecord, EventTier } from "@/types/database";

interface EventDetailPurchaseProps {
  event: EventRecord;
  initialTierId?: string;
}

export function EventDetailPurchase({
  event,
  initialTierId,
}: EventDetailPurchaseProps) {
  const tiers = event.tiers ?? [];
  const requestedTier = initialTierId
    ? tiers.find((t) => t.id === initialTierId && t.quota - t.seats_reserved > 0)
    : null;
  const defaultTier =
    requestedTier ??
    tiers.find((t) => t.quota - t.seats_reserved > 0) ??
    tiers[0] ??
    null;

  const [selectedTierId, setSelectedTierId] = useState<string>(
    defaultTier?.id ?? "",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedTier: EventTier | null =
    tiers.find((t) => t.id === selectedTierId) ?? defaultTier;

  const selectedRemaining = selectedTier
    ? Math.max(0, selectedTier.quota - selectedTier.seats_reserved)
    : 0;
  const isEventClosed =
    event.status === "completed" ||
    event.status === "archived" ||
    selectedRemaining === 0;

  function handleProceedToCheckout() {
    if (!selectedTier || isEventClosed || isPending) return;
    setErrorMessage(null);

    startTransition(async () => {
      const result = await startCheckoutAction({
        eventSlug: event.slug,
        tierId: selectedTier.id,
      });
      if (result?.error) {
        setErrorMessage(result.error);
      }
    });
  }

  const ctaLabel = isPending
    ? "Menyiapkan pesanan..."
    : (selectedTier?.price ?? 0) === 0
      ? "Daftar gratis sekarang"
      : `Lanjut ke pembayaran (${formatRupiah(selectedTier?.price ?? 0)})`;

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Event Content + Package Selection */}
        <div className="space-y-12 lg:col-span-7">
          <section>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-charcoal-ink">
              Tentang acara ini
            </h2>
            <p className="mt-3 max-w-[64ch] text-base leading-relaxed text-slate-body">
              {event.description}
            </p>
          </section>

          {event.learning_points.length > 0 ? (
            <section className="border-t border-[#e8e5dd] pt-10">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-charcoal-ink">
                Apa yang akan kamu pelajari
              </h2>
              <ul className="mt-5 space-y-3.5">
                {event.learning_points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-base leading-relaxed text-charcoal-ink"
                  >
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-cerulean-deep"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {event.speaker_name ? (
            <section className="border-t border-[#e8e5dd] pt-10">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-charcoal-ink">
                Pemateri
              </h2>
              <div className="mt-5 flex items-center gap-4">
                <div
                  aria-hidden="true"
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-soft-mist text-base font-semibold text-cerulean-deep"
                >
                  {event.speaker_name
                    .split(" ")
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-base font-semibold text-charcoal-ink">
                    {event.speaker_name}
                  </p>
                  {event.speaker_role ? (
                    <p className="text-sm text-slate-body">
                      {event.speaker_role}
                    </p>
                  ) : null}
                </div>
              </div>
            </section>
          ) : null}

          <section className="border-t border-[#e8e5dd] pt-10">
            <h2
              id="pilih-paket-heading"
              className="text-2xl font-semibold tracking-[-0.025em] text-charcoal-ink"
            >
              Pilih paket tiket
            </h2>
            <p className="mt-2 text-[15px] text-slate-body">
              Pilih paket yang sesuai dengan kebutuhan akses materi dan rekamanmu.
            </p>

            <div
              role="radiogroup"
              aria-labelledby="pilih-paket-heading"
              className="mt-6 space-y-4"
            >
              {tiers.map((tier) => {
                const remaining = Math.max(0, tier.quota - tier.seats_reserved);
                const soldOut = remaining === 0;
                const selected = selectedTier?.id === tier.id;

                return (
                  <button
                    key={tier.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={soldOut}
                    onClick={() => {
                      setSelectedTierId(tier.id);
                      setErrorMessage(null);
                    }}
                    className={`w-full rounded-lg border p-5 text-left transition-[border-color,background-color] duration-150 ${
                      selected
                        ? "border-2 border-cerulean-deep bg-[#f4fafd]"
                        : "border-[#e3e0d8] bg-pure-white hover:border-cerulean-sky"
                    } ${soldOut ? "cursor-not-allowed opacity-60" : ""}`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`grid h-5 w-5 place-items-center rounded-full border ${
                            selected
                              ? "border-cerulean-deep bg-cerulean-deep"
                              : "border-[#c7ccd1] bg-pure-white"
                          }`}
                        >
                          {selected ? (
                            <span className="h-2 w-2 rounded-full bg-pure-white" />
                          ) : null}
                        </span>
                        <span className="text-base font-semibold text-charcoal-ink">
                          {tier.name}
                        </span>
                      </div>

                      <div className="text-right">
                        <span
                          className={`tabular-nums text-lg font-semibold ${
                            tier.price === 0
                              ? "text-status-success"
                              : "text-charcoal-ink"
                          }`}
                        >
                          {tier.price === 0
                            ? "Gratis"
                            : formatRupiah(tier.price)}
                        </span>
                        <span className="block tabular-nums text-xs text-slate-body">
                          {soldOut
                            ? "Kuota penuh"
                            : `${remaining} dari ${tier.quota} kursi tersisa`}
                        </span>
                      </div>
                    </div>

                    {tier.benefits.length > 0 ? (
                      <ul className="mt-4 space-y-2 border-t border-[#e8e5dd] pt-4">
                        {tier.benefits.map((benefit) => (
                          <li
                            key={benefit}
                            className="flex items-start gap-2.5 text-sm text-slate-body"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-cerulean-deep"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Sticky Summary Column (Desktop) */}
        <aside className="lg:sticky lg:top-[96px] lg:col-span-5">
          <div className="rounded-lg border border-[#e3e0d8] bg-pure-white p-6 shadow-[var(--shadow-card)]">
            <h2 className="text-lg font-semibold text-charcoal-ink">
              Ringkasan pendaftaran
            </h2>

            <dl className="mt-5 space-y-3 border-y border-whisper-border py-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-body">Paket dipilih</dt>
                <dd className="text-right font-semibold text-charcoal-ink">
                  {selectedTier?.name ?? "Reguler"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-body">Jadwal</dt>
                <dd className="text-right tabular-nums text-charcoal-ink">
                  {formatEventDate(event.start_at)} ·{" "}
                  {formatEventTime(event.start_at)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-body">Format</dt>
                <dd className="text-right font-medium text-charcoal-ink">
                  {event.format === "online"
                    ? `Online (${event.meeting_platform ?? "Zoom"})`
                    : `Offline · ${event.venue_city ?? "Tatap muka"}`}
                </dd>
              </div>
              <div className="flex justify-between gap-4 pt-2">
                <dt className="font-medium text-charcoal-ink">Total biaya</dt>
                <dd
                  className={`tabular-nums text-xl font-bold ${
                    (selectedTier?.price ?? 0) === 0
                      ? "text-status-success"
                      : "text-charcoal-ink"
                  }`}
                >
                  {(selectedTier?.price ?? 0) === 0
                    ? "Gratis"
                    : formatRupiah(selectedTier?.price ?? 0)}
                </dd>
              </div>
            </dl>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-body">
              <li className="flex items-center gap-2.5">
                <FileText
                  className="h-4 w-4 shrink-0 text-cerulean-deep"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  {selectedTier?.includes_materials
                    ? "Termasuk unduhan materi PDF di dashboard"
                    : "Materi PDF tidak termasuk pada paket ini"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <PlayCircle
                  className="h-4 w-4 shrink-0 text-cerulean-deep"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  {selectedTier?.includes_recording
                    ? "Termasuk akses rekaman video di dashboard"
                    : "Akses rekaman tersedia pada paket lebih tinggi"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Award
                  className="h-4 w-4 shrink-0 text-status-success"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Sertifikat partisipasi otomatis saat event selesai</span>
              </li>
            </ul>

            {errorMessage ? (
              <p
                role="alert"
                className="mt-5 rounded-sm bg-status-danger-bg px-3.5 py-2.5 text-sm text-status-danger"
              >
                {errorMessage}
              </p>
            ) : null}

            <div className="mt-6">
              <button
                type="button"
                disabled={isEventClosed || isPending}
                onClick={handleProceedToCheckout}
                className={`flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-colors duration-150 ${
                  isEventClosed
                    ? "cursor-not-allowed bg-[#e5e7eb] text-slate-body"
                    : "bg-vibrant-tangerine text-pure-white hover:bg-tangerine-deep disabled:cursor-wait disabled:opacity-75"
                }`}
              >
                <span>
                  {isEventClosed
                    ? "Pendaftaran ditutup atau kuota penuh"
                    : ctaLabel}
                </span>
                {!isEventClosed && !isPending ? (
                  <ArrowRight
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            </div>

            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-body">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>
                {(selectedTier?.price ?? 0) === 0
                  ? "Pendaftaran gratis langsung aktif tanpa langkah pembayaran"
                  : "Kursi dikunci otomatis selama 15 menit saat checkout"}
              </span>
            </p>
          </div>
        </aside>
      </div>

      {/* Persistent Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e3e0d8] bg-pure-white/95 px-5 py-3.5 shadow-[var(--shadow-modal)] backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4">
          <div>
            <span className="block text-xs text-slate-body">
              {selectedTier?.name ?? "Reguler"}
            </span>
            <span className="tabular-nums text-base font-bold text-charcoal-ink">
              {(selectedTier?.price ?? 0) === 0
                ? "Gratis"
                : formatRupiah(selectedTier?.price ?? 0)}
            </span>
          </div>

          <button
            type="button"
            disabled={isEventClosed || isPending}
            onClick={handleProceedToCheckout}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold transition-colors ${
              isEventClosed
                ? "cursor-not-allowed bg-[#e5e7eb] text-slate-body"
                : "bg-vibrant-tangerine text-pure-white hover:bg-tangerine-deep disabled:opacity-75"
            }`}
          >
            <span>
              {isEventClosed
                ? "Kuota penuh"
                : isPending
                  ? "Memproses..."
                  : "Daftar sekarang"}
            </span>
            {!isEventClosed && !isPending ? (
              <ArrowRight
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            ) : null}
          </button>
        </div>
      </div>
    </>
  );
}
