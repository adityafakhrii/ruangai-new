"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  FileText,
  HelpCircle,
  Laptop,
  MessageSquare,
  PlayCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { startCheckoutAction } from "@/app/actions/checkout";
import { formatEventDate, formatEventTime, formatRupiah } from "@/lib/format";
import type { EventRecord, EventTier } from "@/types/database";

interface EventDetailPurchaseProps {
  event: EventRecord;
  initialTierId?: string;
}

function getAudienceGuide(event: EventRecord) {
  if (event.category === "bootcamp") {
    return {
      audience: "Profesional, tim operasional, dan pelaku usaha yang ingin praktik workflow AI",
      prep: "Laptop, browser modern, dan akun Zoom aktif untuk sesi praktik langsung",
    };
  }
  if (event.category === "ai_update") {
    return {
      audience: "Siapa saja yang ingin mengikuti tren AI mingguan secara gratis tanpa riset manual",
      prep: "Perangkat dengan koneksi internet untuk mengikuti siaran YouTube Live",
    };
  }
  if (event.format === "offline") {
    return {
      audience: "Kreator, founder, dan praktisi yang ingin pendampingan langsung di lokasi",
      prep: `Laptop pribadi, pengisi daya, dan E-Ticket QR untuk check-in di ${event.venue_city ?? "lokasi"}`,
    };
  }
  return {
    audience: "Pemula, profesional, dan pembelajar mandiri dari berbagai latar belakang",
    prep: "Laptop atau ponsel dengan koneksi internet serta akun Zoom aktif",
  };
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

  const isOnline = event.format === "online";
  const guide = getAudienceGuide(event);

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
        {/* Left Column: Event Content + Benefits + Learning Points + Package Selection */}
        <div className="space-y-11 lg:col-span-7">
          {/* About & Quick Participant Guide */}
          <section>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-charcoal-ink">
              Tentang acara ini
            </h2>
            <p className="mt-3 max-w-[64ch] text-[15.5px] leading-[1.75] text-slate-body">
              {event.description}
            </p>

            <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-[#e7e5de] bg-pure-white p-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
                  <Users className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-charcoal-ink">
                    Cocok untuk siapa
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-body">
                    {guide.audience}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#e7e5de] bg-pure-white p-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-soft-apricot text-tangerine-deep">
                  <Laptop className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-charcoal-ink">
                    Yang perlu disiapkan
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-body">
                    {guide.prep}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 2x2 Key Benefits Grid (inspired by v5, clean & concise) */}
          <section className="border-t border-[#e8e5dd] pt-9">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-charcoal-ink">
              Benefit yang akan kamu dapatkan
            </h2>
            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
                  <Award className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-charcoal-ink">
                    Sertifikat Digital
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
                    Terbit otomatis dengan kode verifikasi setelah acara selesai.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
                  <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-charcoal-ink">
                    Materi Pembelajaran PDF
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
                    Ringkasan materi dan panduan praktik untuk dipelajari ulang.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-soft-apricot text-tangerine-deep">
                  <MessageSquare className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-charcoal-ink">
                    Sesi Tanya Jawab Interaktif
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
                    Kesempatan berdiskusi langsung mengenai studi kasusmu bersama mentor.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-soft-apricot text-tangerine-deep">
                  {isOnline ? (
                    <PlayCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Users className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </span>
                <div>
                  <p className="text-sm font-semibold text-charcoal-ink">
                    {isOnline ? "Akses Rekaman Sesi" : "Praktik & Jejaring Lokasi"}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
                    {isOnline
                      ? "Tonton ulang video pembahasan langsung dari dashboard peserta."
                      : "Pendampingan langsung di tempat bersama sesama peserta."}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Learning Points as structured scannable cards */}
          {event.learning_points.length > 0 ? (
            <section className="border-t border-[#e8e5dd] pt-9">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-charcoal-ink">
                Apa yang akan kamu pelajari
              </h2>
              <ul className="mt-5 grid gap-3">
                {event.learning_points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 rounded-xl border border-[#e7e5de] bg-pure-white px-4 py-3.5 text-[15px] leading-relaxed text-charcoal-ink"
                  >
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-soft-mist text-cerulean-deep">
                      <Check
                        className="h-3.5 w-3.5"
                        strokeWidth={2.25}
                        aria-hidden="true"
                      />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {event.speaker_name ? (
            <section className="border-t border-[#e8e5dd] pt-9">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-charcoal-ink">
                Pemateri
              </h2>
              <div className="mt-5 flex items-center gap-4 rounded-xl border border-[#e7e5de] bg-pure-white p-4">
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

          <section id="pilih-paket" className="border-t border-[#e8e5dd] pt-9">
            <h2
              id="pilih-paket-heading"
              className="text-2xl font-semibold tracking-[-0.02em] text-charcoal-ink"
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
                    className={`w-full rounded-xl border p-5 text-left transition-[border-color,background-color] duration-150 ${
                      selected
                        ? "border-2 border-cerulean-deep bg-[#f4fafd]"
                        : "border-[#e3e0d8] bg-pure-white hover:border-cerulean-sky"
                    } ${soldOut ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3 pt-0.5">
                        <span
                          aria-hidden="true"
                          className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                            selected
                              ? "border-cerulean-deep bg-cerulean-deep"
                              : "border-[#c7ccd1] bg-pure-white"
                          }`}
                        >
                          {selected ? (
                            <span className="h-2 w-2 rounded-full bg-pure-white" />
                          ) : null}
                        </span>
                        <span className="text-base font-semibold leading-snug text-charcoal-ink">
                          {tier.name}
                        </span>
                      </div>

                      <div className="shrink-0 text-right">
                        <span
                          className={`whitespace-nowrap tabular-nums text-base font-semibold sm:text-lg ${
                            tier.price === 0
                              ? "text-status-success"
                              : "text-charcoal-ink"
                          }`}
                        >
                          {tier.price === 0
                            ? "Gratis"
                            : formatRupiah(tier.price)}
                        </span>
                        <span className="block whitespace-nowrap tabular-nums text-xs text-slate-body">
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
        <aside className="space-y-4 lg:sticky lg:top-[104px] lg:col-span-5">
          <div className="rounded-2xl border border-[#e3e0d8] bg-pure-white p-6 shadow-[var(--shadow-card)]">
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
                <dt className="shrink-0 text-slate-body">Jadwal</dt>
                <dd className="text-right tabular-nums text-charcoal-ink">
                  <span>{formatEventDate(event.start_at)}</span>{" "}
                  <span className="text-cool-stone" aria-hidden="true">
                    ·
                  </span>{" "}
                  <span className="whitespace-nowrap">
                    {formatEventTime(event.start_at)}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-body">Format</dt>
                <dd className="text-right font-medium text-charcoal-ink">
                  {isOnline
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
                className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-center text-sm font-semibold transition-colors duration-150 sm:px-6 sm:text-[15px] ${
                  isEventClosed
                    ? "cursor-not-allowed bg-[#e5e7eb] text-slate-body"
                    : "cursor-pointer bg-vibrant-tangerine text-pure-white hover:bg-tangerine-deep disabled:cursor-wait disabled:opacity-75"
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

          {/* Lightweight Help / Group Registration Card (from v5) */}
          <div className="rounded-2xl border border-[#e3e0d8] bg-pure-white p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
                <HelpCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-charcoal-ink">
                  Butuh informasi paket grup atau tim?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-body">
                  Hubungi tim RuangAI untuk pendaftaran kolektif kampus, komunitas, atau perusahaan.
                </p>
                <Link
                  href="/tentang-kami#organisasi"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
                >
                  <span>Konsultasi pendaftaran tim</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Persistent Pinned Bottom Price & CTA Bar (All Viewports: Mobile + Desktop) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e3e0d8] bg-pure-white/95 px-5 py-3.5 shadow-[0_-10px_30px_rgba(34,44,52,0.08)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 lg:px-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-body">
              <span className="truncate font-medium">
                {selectedTier?.name ?? "Reguler"}
              </span>
              <span className="hidden text-cool-stone sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden tabular-nums sm:inline">
                {selectedRemaining > 0
                  ? `${selectedRemaining} kursi tersisa`
                  : "Kuota penuh"}
              </span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-2.5">
              <span
                className={`tabular-nums text-lg font-bold sm:text-xl ${
                  (selectedTier?.price ?? 0) === 0
                    ? "text-status-success"
                    : "text-charcoal-ink"
                }`}
              >
                {(selectedTier?.price ?? 0) === 0
                  ? "Gratis"
                  : formatRupiah(selectedTier?.price ?? 0)}
              </span>
              <span className="hidden text-xs text-slate-body md:inline">
                {isOnline
                  ? `Online · ${event.meeting_platform ?? "Zoom"}`
                  : `Tatap Muka · ${event.venue_city ?? "Indonesia"}`}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {tiers.length > 1 ? (
              <a
                href="#pilih-paket"
                className="hidden min-h-11 items-center rounded-full border border-[#d6d3cb] px-4 text-xs font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster sm:inline-flex"
              >
                Ganti paket
              </a>
            ) : null}

            <button
              type="button"
              disabled={isEventClosed || isPending}
              onClick={handleProceedToCheckout}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors ${
                isEventClosed
                  ? "cursor-not-allowed bg-[#e5e7eb] text-slate-body"
                  : "cursor-pointer bg-vibrant-tangerine text-pure-white shadow-[0_6px_18px_rgba(249,110,43,0.25)] hover:bg-tangerine-deep disabled:cursor-wait disabled:opacity-75"
              }`}
            >
              <span>
                {isEventClosed
                  ? "Kuota penuh"
                  : isPending
                    ? "Memproses..."
                    : (selectedTier?.price ?? 0) === 0
                      ? "Daftar gratis"
                      : "Daftar sekarang"}
              </span>
              {!isEventClosed && !isPending ? (
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              ) : null}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
