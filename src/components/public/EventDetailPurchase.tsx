"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Timer,
  Users,
} from "lucide-react";
import { startCheckoutAction } from "@/app/actions/checkout";
import { LoginModal } from "@/components/auth/LoginModal";
import { WhatsAppChannelBanner } from "@/components/public/WhatsAppChannelBanner";
import { buildWhatsAppCsUrl, WHATSAPP_CS_NAME } from "@/lib/contacts";
import { getTierDiscountPercent } from "@/lib/event-utils";
import {
  buildCodepolitanPaymentUrl,
  type PaymentPrefillProfile,
} from "@/lib/external-payment";
import { formatEventDate, formatEventTime, formatRupiah } from "@/lib/format";
import type { EventRecord, EventTier, MentorRecord } from "@/types/database";

interface EventDetailPurchaseProps {
  event: EventRecord;
  mentors?: MentorRecord[];
  initialTierId?: string;
  isSignedIn?: boolean;
  supabaseReady?: boolean;
  autoCheckout?: boolean;
  participantProfile?: PaymentPrefillProfile | null;
}

function slugifyName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "mentor"
  );
}

function getAudienceGuide(event: EventRecord) {
  let defaultAudience =
    "Pemula hingga profesional yang ingin belajar AI dari dasar.";
  let defaultPrep = "HP atau laptop dengan internet serta Zoom aktif.";

  if (event.category === "bootcamp") {
    defaultAudience =
      "Peserta yang ingin praktik langsung membuat workflow AI.";
    defaultPrep = "Laptop, browser, dan akun Zoom aktif.";
  } else if (event.category === "ai_update") {
    defaultAudience =
      "Siapa saja yang ingin tahu kabar AI terbaru tiap minggu.";
    defaultPrep = "HP atau laptop dengan internet untuk YouTube Live.";
  } else if (event.format === "offline") {
    defaultAudience =
      "Peserta yang ingin dibimbing langsung tatap muka di lokasi.";
    defaultPrep = `Laptop pribadi, charger, dan tiket QR di ${event.venue_city ?? "lokasi"}.`;
  }

  return {
    audience: event.audience_guide?.trim() || defaultAudience,
    prep: event.preparation_guide?.trim() || defaultPrep,
  };
}

function getBenefitCardMeta(label: string, idx: number) {
  const lower = label.toLowerCase();
  if (lower.includes("sertifikat")) {
    return {
      icon: Award,
      tint: "bg-soft-mist text-cerulean-deep",
      helper: "Tersedia di dashboard setelah sesi selesai.",
    };
  }
  if (lower.includes("materi") || lower.includes("pdf") || lower.includes("slide")) {
    return {
      icon: BookOpen,
      tint: "bg-soft-mist text-cerulean-deep",
      helper: "Panduan ringkas bisa diunduh ulang kapan saja.",
    };
  }
  if (lower.includes("rekaman") || lower.includes("recording")) {
    return {
      icon: PlayCircle,
      tint: "bg-soft-apricot text-tangerine-deep",
      helper: "Bisa diputar ulang langsung dari ruang event.",
    };
  }
  if (
    lower.includes("tanya jawab") ||
    lower.includes("q&a") ||
    lower.includes("konsultasi") ||
    lower.includes("diskusi")
  ) {
    return {
      icon: MessageSquare,
      tint: "bg-soft-apricot text-tangerine-deep",
      helper: "Interaktif langsung bersama mentor.",
    };
  }
  if (lower.includes("prompt") || lower.includes("template")) {
    return {
      icon: FileText,
      tint: "bg-soft-mist text-cerulean-deep",
      helper: "Siap disalin dan langsung dipraktikkan.",
    };
  }
  if (lower.includes("komunitas") || lower.includes("grup") || lower.includes("lokasi")) {
    return {
      icon: Users,
      tint: "bg-soft-apricot text-tangerine-deep",
      helper: "Terhubung bersama sesama peserta RuangAI.",
    };
  }
  return {
    icon: Check,
    tint:
      idx % 2 === 0
        ? "bg-soft-mist text-cerulean-deep"
        : "bg-soft-apricot text-tangerine-deep",
    helper: "Termasuk dalam fasilitas paket utama event ini.",
  };
}

export function EventDetailPurchase({
  event,
  mentors = [],
  initialTierId,
  isSignedIn = false,
  supabaseReady = false,
  autoCheckout = false,
  participantProfile = null,
}: EventDetailPurchaseProps) {
  const router = useRouter();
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
  const [signedIn, setSignedIn] = useState(isSignedIn);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const autoCheckoutRanRef = useRef(false);
  const [gimmickSeconds, setGimmickSeconds] = useState<number>(15 * 60);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setGimmickSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const gimmickMins = String(Math.floor(gimmickSeconds / 60)).padStart(2, "0");
  const gimmickSecs = String(gimmickSeconds % 60).padStart(2, "0");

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

  useEffect(() => {
    setSignedIn(isSignedIn);
  }, [isSignedIn]);

  function runCheckout(tierId: string, openedExternalAlready = false) {
    if (isEventClosed || isPending) return;
    setErrorMessage(null);

    startTransition(async () => {
      const result = await startCheckoutAction({
        eventSlug: event.slug,
        tierId,
      });
      if (result?.error) {
        setErrorMessage(result.error);
        return;
      }
      if (!openedExternalAlready && result?.externalPaymentUrl) {
        window.open(result.externalPaymentUrl, "_blank", "noopener,noreferrer");
      }
      if (result?.redirectTo) {
        router.push(result.redirectTo);
      }
    });
  }

  useEffect(() => {
    if (
      autoCheckout &&
      signedIn &&
      selectedTier &&
      !isEventClosed &&
      !autoCheckoutRanRef.current
    ) {
      autoCheckoutRanRef.current = true;
      runCheckout(selectedTier.id, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoCheckout, signedIn]);

  function handleProceedToCheckout() {
    if (!selectedTier || isEventClosed || isPending) return;
    if (!signedIn) {
      setErrorMessage(null);
      setLoginModalOpen(true);
      return;
    }

    let openedExternal = false;
    if (selectedTier.price > 0) {
      const paymentUrl = buildCodepolitanPaymentUrl(participantProfile);
      window.open(paymentUrl, "_blank", "noopener,noreferrer");
      openedExternal = true;
    }

    runCheckout(selectedTier.id, openedExternal);
  }

  const ctaLabel = isPending
    ? "Menyiapkan pesanan..."
    : (selectedTier?.price ?? 0) === 0
      ? "Daftar gratis sekarang"
      : `Lanjut ke pembayaran (${formatRupiah(selectedTier?.price ?? 0)})`;

  return (
    <>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Event Content + Benefits + Learning Points + Package Selection */}
        <div className="min-w-0 space-y-11 lg:col-span-8">
          {/* About & Quick Participant Guide */}
          <section>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-[28px]">
              Tentang acara ini
            </h2>
            <p className="mt-3.5 text-[17px] leading-[1.75] text-charcoal-ink/85 sm:text-lg">
              {event.description}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
                  <Users className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-base font-bold text-charcoal-ink">
                    Cocok untuk siapa
                  </p>
                  <p className="mt-1 text-[15px] leading-relaxed text-slate-body">
                    {guide.audience}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-soft-apricot text-tangerine-deep">
                  <Laptop className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-base font-bold text-charcoal-ink">
                    Yang perlu disiapkan
                  </p>
                  <p className="mt-1 text-[15px] leading-relaxed text-slate-body">
                    {guide.prep}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Key Benefits Grid — synced to the first ticket tier's benefits */}
          <section className="border-t border-[#e8e5dd] pt-9">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-[28px]">
              Manfaat untuk kamu
            </h2>
            {tiers[0]?.benefits && tiers[0].benefits.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {tiers[0].benefits.map((benefit, idx) => {
                  const meta = getBenefitCardMeta(benefit, idx);
                  const Icon = meta.icon;
                  return (
                    <div
                      key={`${benefit}-${idx}`}
                      className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-5"
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${meta.tint}`}
                      >
                        <Icon
                          className="h-5 w-5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-bold leading-snug text-charcoal-ink">
                          {benefit}
                        </p>
                        <p className="mt-1 text-sm leading-snug text-slate-body">
                          {meta.helper}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
                    <Award className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-base font-bold text-charcoal-ink">
                      Sertifikat Digital
                    </p>
                    <p className="mt-1 text-[15px] leading-snug text-slate-body">
                      Otomatis terbit setelah acara selesai.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
                    <BookOpen className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-base font-bold text-charcoal-ink">
                      Materi PDF
                    </p>
                    <p className="mt-1 text-[15px] leading-snug text-slate-body">
                      Panduan ringkas bisa diunduh ulang.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-soft-apricot text-tangerine-deep">
                    <MessageSquare className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-base font-bold text-charcoal-ink">
                      Tanya Jawab Langsung
                    </p>
                    <p className="mt-1 text-[15px] leading-snug text-slate-body">
                      Diskusi langsung bersama mentor.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-soft-apricot text-tangerine-deep">
                    {isOnline ? (
                      <PlayCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Users className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="text-base font-bold text-charcoal-ink">
                      {isOnline ? "Rekaman Sesi" : "Praktik di Lokasi"}
                    </p>
                    <p className="mt-1 text-[15px] leading-snug text-slate-body">
                      {isOnline
                        ? "Bisa diputar ulang dari dashboard."
                        : "Dibimbing langsung di tempat acara."}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Learning Points as structured scannable cards */}
          {event.learning_points.length > 0 ? (
            <section className="border-t border-[#e8e5dd] pt-9">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-[28px]">
                Materi yang dipelajari
              </h2>
              <ul className="mt-5 grid gap-3.5">
                {event.learning_points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3.5 rounded-xl border border-[#e7e5de] bg-pure-white px-5 py-4 text-base leading-relaxed text-charcoal-ink sm:text-[17px]"
                  >
                    <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-soft-mist text-cerulean-deep">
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

          {mentors.length > 0 || event.speaker_name ? (
            <section className="border-t border-[#e8e5dd] pt-9">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-[28px]">
                Mentor
              </h2>
              <div
                className={`mt-5 grid gap-4 ${
                  mentors.length > 1 ? "sm:grid-cols-2" : ""
                }`}
              >
                {(mentors.length > 0
                  ? mentors
                  : [
                      {
                        id: "fallback",
                        slug: slugifyName(event.speaker_name ?? "mentor"),
                        name: event.speaker_name ?? "Tim Pengajar RuangAI",
                        role: event.speaker_role ?? "",
                        organization: "",
                        avatar_url: event.speaker_avatar_url,
                      },
                    ]
                ).map((m) => (
                  <Link
                    key={m.id}
                    href={`/mentors/${m.slug}`}
                    className="group flex items-center justify-between gap-4 rounded-xl border border-[#e7e5de] bg-pure-white p-5 transition-colors hover:border-cerulean-sky hover:bg-[#fcfbf9]"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      {m.avatar_url ? (
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#e3e0d8] bg-soft-mist">
                          <Image
                            src={m.avatar_url}
                            alt={m.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          aria-hidden="true"
                          className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-soft-mist text-lg font-bold text-cerulean-deep"
                        >
                          {m.name
                            .split(" ")
                            .slice(0, 2)
                            .map((n) => n[0])
                            .join("")}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-lg font-bold text-charcoal-ink transition-colors group-hover:text-cerulean-deep">
                          {m.name}
                        </p>
                        {m.role ? (
                          <p className="line-clamp-2 text-sm text-slate-body sm:truncate">
                            {m.role}
                            {m.organization ? ` · ${m.organization}` : ""}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-cerulean-deep transition-transform group-hover:translate-x-0.5">
                      <span>Profil</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <section id="pilih-paket" className="border-t border-[#e8e5dd] pt-9">
            <h2
              id="pilih-paket-heading"
              className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-[28px]"
            >
              Pilih paket tiket
            </h2>
            <p className="mt-2 text-base text-slate-body">
              Pilih paket yang sesuai kebutuhanmu.
            </p>

            <div
              role="radiogroup"
              aria-labelledby="pilih-paket-heading"
              className={`mt-5 ${
                tiers.length > 1
                  ? "grid grid-cols-1 gap-4 sm:grid-cols-2"
                  : "space-y-3"
              }`}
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
                    className={`flex w-full flex-col justify-between rounded-xl border p-4 text-left transition-[border-color,background-color] duration-150 sm:p-5 ${
                      selected
                        ? "border-2 border-cerulean-deep bg-[#f4fafd]"
                        : "border-[#e3e0d8] bg-pure-white hover:border-cerulean-sky"
                    } ${soldOut ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          {tier.is_popular ? (
                            <span className="mb-1.5 inline-flex items-center rounded-full bg-vibrant-tangerine px-2.5 py-0.5 text-[11px] font-bold text-pure-white">
                              Paling diminati
                            </span>
                          ) : null}
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full border ${
                                selected
                                  ? "border-cerulean-deep bg-cerulean-deep"
                                  : "border-[#c7ccd1] bg-pure-white"
                              }`}
                            >
                              {selected ? (
                                <span className="h-1.5 w-1.5 rounded-full bg-pure-white" />
                              ) : null}
                            </span>
                            <span className="text-base font-bold leading-snug text-charcoal-ink sm:text-[17px]">
                              {tier.name}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          {tier.original_price && tier.original_price > tier.price ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <span className="tabular-nums text-xs text-cool-stone line-through">
                                {formatRupiah(tier.original_price)}
                              </span>
                              {getTierDiscountPercent(
                                tier.price,
                                tier.original_price,
                              ) ? (
                                <span className="rounded-full bg-soft-apricot px-1.5 py-0.5 text-[10px] font-bold text-tangerine-deep">
                                  -
                                  {getTierDiscountPercent(
                                    tier.price,
                                    tier.original_price,
                                  )}
                                  %
                                </span>
                              ) : null}
                            </div>
                          ) : null}
                          <span
                            className={`whitespace-nowrap tabular-nums text-lg font-bold sm:text-xl ${
                              tier.price === 0
                                ? "text-status-success"
                                : "text-charcoal-ink"
                            }`}
                          >
                            {tier.price === 0
                              ? "Gratis"
                              : formatRupiah(tier.price)}
                          </span>
                          <span className="block whitespace-nowrap tabular-nums text-xs font-medium text-slate-body">
                            {soldOut
                              ? "Kuota penuh"
                              : `Sisa ${remaining} kursi`}
                          </span>
                        </div>
                      </div>

                      {tier.benefits.length > 0 ? (
                        <ul className="mt-3 space-y-1.5 border-t border-[#e8e5dd] pt-3">
                          {tier.benefits.map((benefit) => (
                            <li
                              key={benefit}
                              className="flex items-start gap-2 text-sm text-slate-body"
                            >
                              <Check
                                className="mt-0.5 h-4 w-4 shrink-0 text-cerulean-deep"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Sticky Summary Column (Desktop) */}
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-[104px] lg:col-span-4">
          {/* Gimmick Promo Countdown Card */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-tangerine-deep/20 bg-[#fff5ed] px-4 py-3.5 shadow-[var(--shadow-card)]">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-vibrant-tangerine text-pure-white">
              <Timer className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-tangerine-deep">
                {(selectedTier?.price ?? 0) > 0
                  ? "Diskon berakhir dalam"
                  : "Pendaftaran ditutup dalam"}
              </p>
              <div className="mt-2 grid w-full grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-start gap-1 tabular-nums text-charcoal-ink">
                <div className="text-center">
                  <span className="block text-xl font-extrabold leading-none">
                    00
                  </span>
                  <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-body">
                    Hari
                  </span>
                </div>
                <span className="pt-0.5 text-base font-bold leading-none text-tangerine-deep">
                  :
                </span>
                <div className="text-center">
                  <span className="block text-xl font-extrabold leading-none">
                    00
                  </span>
                  <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-body">
                    Jam
                  </span>
                </div>
                <span className="pt-0.5 text-base font-bold leading-none text-tangerine-deep">
                  :
                </span>
                <div className="text-center">
                  <span className="block text-xl font-extrabold leading-none">
                    {gimmickMins}
                  </span>
                  <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-body">
                    Menit
                  </span>
                </div>
                <span className="pt-0.5 text-base font-bold leading-none text-tangerine-deep">
                  :
                </span>
                <div className="text-center">
                  <span className="block text-xl font-extrabold leading-none text-vibrant-tangerine">
                    {gimmickSecs}
                  </span>
                  <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-body">
                    Detik
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[#e3e0d8] bg-pure-white p-5 shadow-[var(--shadow-card)]">
            <span className="absolute right-0 top-0 rounded-bl-xl bg-[#ef4444] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-pure-white">
              Limited seats
            </span>

            <h2 className="text-lg font-bold text-charcoal-ink">
              Ringkasan pendaftaran
            </h2>

            <dl className="mt-4 space-y-3 border-y border-whisper-border py-4 text-[15px]">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-body">Paket</dt>
                <dd className="text-right font-semibold text-charcoal-ink">
                  {selectedTier?.name ?? "Reguler"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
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
              <div className="flex justify-between gap-3">
                <dt className="text-slate-body">Format</dt>
                <dd className="text-right font-medium text-charcoal-ink">
                  {isOnline
                    ? `Online (${event.meeting_platform ?? "Zoom"})`
                    : `Offline · ${event.venue_city ?? "Tatap muka"}`}
                </dd>
              </div>
              <div className="pt-1.5">
                <dt className="text-sm font-semibold text-charcoal-ink">
                  Total biaya
                </dt>
                {(selectedTier?.price ?? 0) > 0 ? (
                  <dd className="mt-1">
                    {selectedTier?.original_price &&
                    selectedTier.original_price > selectedTier.price ? (
                      <span className="block tabular-nums text-sm text-cool-stone line-through">
                        {formatRupiah(selectedTier.original_price)}
                      </span>
                    ) : null}
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <span className="tabular-nums text-2xl font-extrabold text-charcoal-ink">
                        {formatRupiah(selectedTier?.price ?? 0)}
                      </span>
                      {getTierDiscountPercent(
                        selectedTier?.price ?? 0,
                        selectedTier?.original_price,
                      ) ? (
                        <span className="rounded-md bg-soft-apricot px-2 py-0.5 text-xs font-extrabold text-tangerine-deep">
                          Hemat{" "}
                          {getTierDiscountPercent(
                            selectedTier?.price ?? 0,
                            selectedTier?.original_price,
                          )}
                          %
                        </span>
                      ) : null}
                    </div>
                  </dd>
                ) : (
                  <dd className="mt-0.5 tabular-nums text-2xl font-bold text-status-success">
                    Gratis
                  </dd>
                )}
              </div>
            </dl>

            <ul className="mt-5 space-y-2.5 text-[15px] text-slate-body">
              <li className="flex items-center gap-2.5">
                <FileText
                  className="h-4 w-4 shrink-0 text-cerulean-deep"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  {selectedTier?.includes_materials
                    ? "Termasuk unduhan materi PDF"
                    : "Materi PDF tidak termasuk"}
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
                    ? "Termasuk rekaman video ulang"
                    : "Tanpa akses rekaman video"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Award
                  className="h-4 w-4 shrink-0 text-status-success"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Termasuk sertifikat digital</span>
              </li>
            </ul>

            {errorMessage ? (
              <p
                role="alert"
                className="mt-5 rounded-xl bg-status-danger-bg px-4 py-3 text-[15px] text-status-danger"
              >
                {errorMessage}
              </p>
            ) : null}

            <div className="mt-6">
              <button
                type="button"
                disabled={isEventClosed || isPending}
                onClick={handleProceedToCheckout}
                className={`flex min-h-13 w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-center text-base font-bold transition-colors duration-150 ${
                  isEventClosed
                    ? "cursor-not-allowed bg-[#e5e7eb] text-slate-body"
                    : "cursor-pointer bg-vibrant-tangerine text-pure-white hover:bg-tangerine-deep disabled:cursor-wait disabled:opacity-75"
                }`}
              >
                <span>
                  {isEventClosed
                    ? "Pendaftaran ditutup atau penuh"
                    : ctaLabel}
                </span>
                {!isEventClosed && !isPending ? (
                  <ArrowRight
                    className="h-5 w-5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            </div>

            <p className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-body">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>
                {(selectedTier?.price ?? 0) === 0
                  ? "Langsung aktif setelah daftar"
                  : "Kursi dikunci 15 menit saat bayar"}
              </span>
            </p>
          </div>

          {/* Lightweight Help / Group Registration Card */}
          <div className="rounded-2xl border border-[#e3e0d8] bg-pure-white p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
                <HelpCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-bold text-charcoal-ink">
                  Daftar bersama tim atau grup?
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-body">
                  Kami bantu pendaftaran kolektif kantor atau komunitas.
                </p>
                <a
                  href={buildWhatsAppCsUrl(
                    `Halo ${WHATSAPP_CS_NAME}, saya ingin bertanya mengenai pendaftaran grup atau event "${event.title}".`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
                >
                  <span>Hubungi {WHATSAPP_CS_NAME} via WhatsApp</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <WhatsAppChannelBanner compact />
        </aside>
      </div>

      {/* Persistent Pinned Bottom Price & CTA Bar (All Viewports: Mobile + Desktop) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e3e0d8] bg-pure-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(34,44,52,0.08)] backdrop-blur-md sm:px-5 sm:pt-3.5 sm:pb-[max(0.875rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 lg:px-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-body">
              <span className="truncate">
                {selectedTier?.name ?? "Reguler"}
              </span>
              <span className="hidden text-cool-stone sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden tabular-nums sm:inline">
                {selectedRemaining > 0
                  ? `Sisa ${selectedRemaining} kursi`
                  : "Kuota penuh"}
              </span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-2.5">
              <span
                className={`tabular-nums text-xl font-bold sm:text-2xl ${
                  (selectedTier?.price ?? 0) === 0
                    ? "text-status-success"
                    : "text-charcoal-ink"
                }`}
              >
                {(selectedTier?.price ?? 0) === 0
                  ? "Gratis"
                  : formatRupiah(selectedTier?.price ?? 0)}
              </span>
              <span className="hidden text-sm text-slate-body md:inline">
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
                className="hidden min-h-12 items-center rounded-full border border-[#d6d3cb] px-5 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster sm:inline-flex"
              >
                Ganti paket
              </a>
            ) : null}

            <button
              type="button"
              disabled={isEventClosed || isPending}
              onClick={handleProceedToCheckout}
              className={`inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm sm:text-base font-bold transition-colors ${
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

      <LoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        nextPath={`/events/${event.slug}?tier=${encodeURIComponent(selectedTier?.id ?? "")}&autoCheckout=1`}
        supabaseReady={supabaseReady}
        title="Masuk dulu untuk lanjut daftar"
        subtitle={`Paket "${selectedTier?.name ?? "Tiket"}" kamu tetap tersimpan dan langsung diproses setelah masuk Google.`}
        onSuccess={() => {
          setSignedIn(true);
          if (selectedTier) {
            runCheckout(selectedTier.id);
          }
        }}
      />
    </>
  );
}
