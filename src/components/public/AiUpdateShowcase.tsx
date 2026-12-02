"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  PlayCircle,
  Radio,
  X,
} from "lucide-react";
import { LoginModal } from "@/components/auth/LoginModal";
import { OnboardingWizard } from "@/components/dashboard/OnboardingWizard";
import { formatEventDate, formatEventTime } from "@/lib/format";
import type { AiUpdateRecord } from "@/lib/ai-update-types";
import type { DemoProfile } from "@/lib/demo-store";

interface CountdownState {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function getCountdownParts(iso: string): CountdownState {
  const diff = Math.max(0, new Date(iso).getTime() - Date.now());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1_000);
  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

function fireSilentAiUpdateRegistration(aiUpdateId: string) {
  try {
    void fetch("/api/ai-updates/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aiUpdateId }),
      keepalive: true,
    });
  } catch {
    // ignore network failure so YouTube open stays uninterrupted
  }
}

interface AiUpdateShowcaseProps {
  upcoming: AiUpdateRecord[];
  completed: AiUpdateRecord[];
  isSignedIn: boolean;
  onboardingCompleted: boolean;
  initialProfile?: DemoProfile | null;
  supabaseReady: boolean;
  initialWatchAiId?: string;
  showCompletedSection?: boolean;
  maxCompleted?: number;
}

export function AiUpdateShowcase({
  upcoming,
  completed,
  isSignedIn: initialSignedIn,
  onboardingCompleted: initialOnboardingCompleted,
  initialProfile = null,
  supabaseReady,
  initialWatchAiId,
  showCompletedSection = true,
  maxCompleted = 3,
}: AiUpdateShowcaseProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [signedIn, setSignedIn] = useState(initialSignedIn);
  const [onboardingCompleted, setOnboardingCompleted] = useState(
    initialOnboardingCompleted,
  );
  const [profile, setProfile] = useState<DemoProfile | null>(initialProfile);

  const [pendingItem, setPendingItem] = useState<AiUpdateRecord | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [surveyOpen, setSurveyOpen] = useState(false);
  const [readyToWatchItem, setReadyToWatchItem] = useState<AiUpdateRecord | null>(
    null,
  );

  const surveyDialogRef = useRef<HTMLDialogElement>(null);
  const readyDialogRef = useRef<HTMLDialogElement>(null);
  const resumedWatchRef = useRef(false);

  useEffect(() => {
    setSignedIn(initialSignedIn);
  }, [initialSignedIn]);

  useEffect(() => {
    setOnboardingCompleted(initialOnboardingCompleted);
  }, [initialOnboardingCompleted]);

  useEffect(() => {
    const dialog = surveyDialogRef.current;
    if (!dialog) return;
    if (surveyOpen && !dialog.open) {
      dialog.showModal();
    } else if (!surveyOpen && dialog.open) {
      dialog.close();
    }
  }, [surveyOpen]);

  useEffect(() => {
    const dialog = readyDialogRef.current;
    if (!dialog) return;
    if (readyToWatchItem && !dialog.open) {
      dialog.showModal();
    } else if (!readyToWatchItem && dialog.open) {
      dialog.close();
    }
  }, [readyToWatchItem]);

  async function resolveAndLaunchAiUpdate(item: AiUpdateRecord) {
    try {
      const res = await fetch(
        `/api/ai-updates/register?id=${encodeURIComponent(item.id)}`,
      );
      const state = (await res.json()) as {
        signedIn: boolean;
        onboardingCompleted: boolean;
        profile: DemoProfile | null;
      };

      setSignedIn(state.signedIn);
      setOnboardingCompleted(state.onboardingCompleted);
      if (state.profile) setProfile(state.profile);

      if (!state.signedIn) {
        setPendingItem(item);
        setLoginOpen(true);
        return;
      }

      if (!state.onboardingCompleted) {
        setPendingItem(item);
        setSurveyOpen(true);
        return;
      }

      await fetch("/api/ai-updates/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aiUpdateId: item.id }),
      });

      const opened = window.open(
        item.youtube_url,
        "_blank",
        "noopener,noreferrer",
      );
      if (!opened) {
        setReadyToWatchItem(item);
      }
      router.refresh();
    } catch {
      setReadyToWatchItem(item);
    }
  }

  // Resume automatically after OAuth callback redirect (?watchAi=...)
  useEffect(() => {
    if (!initialWatchAiId || resumedWatchRef.current) return;
    const target = [...upcoming, ...completed].find(
      (item) => item.id === initialWatchAiId,
    );
    if (!target) return;
    resumedWatchRef.current = true;
    void resolveAndLaunchAiUpdate(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialWatchAiId]);

  function handleGatedTrigger(item: AiUpdateRecord) {
    setPendingItem(item);
    if (!signedIn) {
      setLoginOpen(true);
      return;
    }
    if (!onboardingCompleted) {
      setSurveyOpen(true);
      return;
    }
    void resolveAndLaunchAiUpdate(item);
  }

  async function handleLoginSuccess() {
    setSignedIn(true);
    setLoginOpen(false);
    if (pendingItem) {
      await resolveAndLaunchAiUpdate(pendingItem);
    } else {
      router.refresh();
    }
  }

  async function handleSurveyCompleted() {
    setOnboardingCompleted(true);
    setSurveyOpen(false);
    const item = pendingItem;
    if (!item) return;

    await fetch("/api/ai-updates/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aiUpdateId: item.id }),
    });

    const opened = window.open(
      item.youtube_url,
      "_blank",
      "noopener,noreferrer",
    );
    if (!opened) {
      setReadyToWatchItem(item);
    }
    setPendingItem(null);
    router.refresh();
  }

  const canDirectWatch = signedIn && onboardingCompleted;
  const visibleCompleted = completed.slice(0, maxCompleted);

  return (
    <>
      {upcoming.length > 0 ? (
        <div
          data-stagger-group
          className={`mt-10 grid gap-6 ${
            upcoming.length === 1 ? "mx-auto max-w-[760px]" : "md:grid-cols-2"
          }`}
        >
          {upcoming.map((item) => (
            <AiUpdateItemCard
              key={item.id}
              item={item}
              canDirectWatch={canDirectWatch}
              onGatedClick={handleGatedTrigger}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-[#e7e5de] bg-warm-alabaster/70 px-6 py-10 text-center text-sm text-slate-body">
          Jadwal siaran YouTube Live AI Update pekan berikutnya akan segera diumumkan. Sementara itu, kamu bisa menonton tayangan ulang edisi sebelumnya di bawah ini.
        </div>
      )}

      {showCompletedSection && visibleCompleted.length > 0 ? (
        <div className="mt-14 border-t border-[#ece9e1] pt-10">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-body">
                Arsip Siaran
              </p>
              <h3 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-charcoal-ink">
                Event Selesai · Tonton Rekaman di YouTube
              </h3>
            </div>
            <p className="text-sm text-slate-body">
              Ketinggalan sesi live pekan lalu? Putar ulang rekamannya langsung di YouTube CODEPOLITAN.
            </p>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleCompleted.map((item) => (
              <AiUpdateItemCard
                key={item.id}
                item={item}
                canDirectWatch={canDirectWatch}
                onGatedClick={handleGatedTrigger}
              />
            ))}
          </div>
        </div>
      ) : null}

      {/* Login Modal when clicking AI Update before signing in */}
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        nextPath={
          pendingItem
            ? `${pathname}?watchAi=${encodeURIComponent(pendingItem.id)}`
            : pathname
        }
        supabaseReady={supabaseReady}
        title="Masuk untuk menonton AI Update"
        subtitle="Masuk atau daftar sebentar agar akses YouTube Live dan riwayat keikutsertaanmu tersimpan di dashboard."
        onSuccess={() => {
          void handleLoginSuccess();
        }}
      />

      {/* Survey / Onboarding Modal right after login when needed */}
      <dialog
        ref={surveyDialogRef}
        aria-label="Lengkapi survei singkat peserta AI Update"
        onCancel={(e) => {
          e.preventDefault();
          setSurveyOpen(false);
        }}
        onClick={(e) => {
          if (e.target === surveyDialogRef.current) {
            setSurveyOpen(false);
          }
        }}
        className="ruangai-modal m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[740px] overflow-y-auto rounded-[28px] border border-[#e8e5dd] bg-warm-alabaster p-0 text-charcoal-ink shadow-[0_24px_70px_rgba(34,44,52,0.24)]"
      >
        <div className="relative px-4 py-5 sm:px-6">
          <button
            type="button"
            onClick={() => setSurveyOpen(false)}
            aria-label="Tutup survei"
            className="absolute right-5 top-5 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e3e7ec] bg-pure-white text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          {surveyOpen ? (
            <OnboardingWizard
              initialProfile={
                profile ?? {
                  full_name: "Peserta RuangAI",
                  certificate_name: "Peserta RuangAI",
                  email: "",
                  whatsapp_number: "",
                  occupation: "",
                  organization: "",
                }
              }
              contextLabel={
                pendingItem
                  ? `Isi data & survei singkat 1 kali sebelum membuka "${pendingItem.title}" di YouTube.`
                  : "Lengkapi data & survei singkat sebelum menonton AI Update di YouTube."
              }
              onCompleted={handleSurveyCompleted}
            />
          ) : null}
        </div>
      </dialog>

      {/* Fallback dialog if browser blocks pop-up right after survey submission */}
      <dialog
        ref={readyDialogRef}
        aria-labelledby="ai-update-ready-title"
        onCancel={(e) => {
          e.preventDefault();
          setReadyToWatchItem(null);
        }}
        onClick={(e) => {
          if (e.target === readyDialogRef.current) {
            setReadyToWatchItem(null);
          }
        }}
        className="ruangai-modal m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-[24px] border border-[#e8e5dd] bg-pure-white p-0 text-charcoal-ink shadow-[0_24px_70px_rgba(34,44,52,0.22)]"
      >
        {readyToWatchItem ? (
          <div className="relative px-7 pb-7 pt-8 text-center">
            <button
              type="button"
              onClick={() => setReadyToWatchItem(null)}
              aria-label="Tutup"
              className="absolute right-5 top-5 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e3e7ec] bg-pure-white text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-status-success-bg text-status-success">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>

            <h2
              id="ai-update-ready-title"
              className="mt-4 text-xl font-bold text-charcoal-ink"
            >
              Akses YouTube Siap Dibuka
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-body">
              Kamu sudah tercatat di {readyToWatchItem.title}. Klik tombol di bawah untuk langsung membuka YouTube CODEPOLITAN.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <a
                href={readyToWatchItem.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setReadyToWatchItem(null)}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-3 text-sm font-bold text-pure-white transition-colors hover:bg-tangerine-deep"
              >
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                <span>
                  {readyToWatchItem.status === "completed"
                    ? "Lihat Rekaman di YouTube"
                    : "Buka YouTube Live Sekarang"}
                </span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}

function AiUpdateItemCard({
  item,
  canDirectWatch,
  onGatedClick,
}: {
  item: AiUpdateRecord;
  canDirectWatch: boolean;
  onGatedClick: (item: AiUpdateRecord) => void;
}) {
  const [countdown, setCountdown] = useState<CountdownState | null>(null);
  const isCompleted = item.status === "completed";

  useEffect(() => {
    if (isCompleted) return;
    setCountdown(getCountdownParts(item.start_at));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(item.start_at));
    }, 1_000);
    return () => window.clearInterval(timer);
  }, [item.start_at, isCompleted]);

  const posterSrc = item.banner_url || "/images/events/poster-ai-update.jpg";
  const ctaLabel = isCompleted
    ? "Lihat Rekaman di YouTube"
    : "Tonton Live di YouTube";

  return (
    <article
      data-stagger-item
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#e7e5de] bg-pure-white shadow-[0_6px_22px_rgba(45,110,142,0.05)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-[#d4e3ec] hover:shadow-[0_18px_42px_rgba(45,110,142,0.11)]"
    >
      {canDirectWatch ? (
        <a
          href={item.youtube_url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => fireSilentAiUpdateRegistration(item.id)}
          className="relative block aspect-[16/9] w-full overflow-hidden bg-soft-mist/40"
        >
          <Image
            src={posterSrc}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </a>
      ) : (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => onGatedClick(item)}
          className="relative block aspect-[16/9] w-full cursor-pointer overflow-hidden bg-soft-mist/40 text-left"
        >
          <Image
            src={posterSrc}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </button>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {isCompleted ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2f6] px-2.5 py-0.5 font-semibold text-charcoal-ink">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-slate-body" />
              <span>Event Selesai</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-semibold text-cerulean-deep">
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              <span>YouTube Live</span>
            </span>
          )}

          <span className="rounded-full bg-status-success-bg px-2.5 py-0.5 font-bold text-status-success">
            Gratis
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 text-[18px] font-semibold leading-[1.38] tracking-[-0.01em] text-charcoal-ink">
          {canDirectWatch ? (
            <a
              href={item.youtube_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => fireSilentAiUpdateRegistration(item.id)}
              className="transition-colors hover:text-cerulean-deep"
            >
              {item.title}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onGatedClick(item)}
              className="cursor-pointer text-left transition-colors hover:text-cerulean-deep"
            >
              {item.title}
            </button>
          )}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-[1.6] text-slate-body">
          {item.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] font-medium text-slate-body">
            <span className="inline-flex items-center gap-1.5">
              <Calendar
                className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{formatEventDate(item.start_at)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{formatEventTime(item.start_at)}</span>
            </span>
          </div>

          {!isCompleted ? (
            <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-[#ece9e1] bg-warm-alabaster/80 px-3.5 py-2.5 text-xs">
              <span className="shrink-0 font-medium text-slate-body">
                Tayang dalam
              </span>
              <div className="flex items-center gap-1.5 tabular-nums font-semibold text-charcoal-ink">
                <span>
                  {countdown?.days ?? "--"}
                  <span className="ml-0.5 font-normal text-slate-body">h</span>
                </span>
                <span className="text-cool-stone" aria-hidden="true">
                  ·
                </span>
                <span>
                  {countdown?.hours ?? "--"}
                  <span className="ml-0.5 font-normal text-slate-body">j</span>
                </span>
                <span className="text-cool-stone" aria-hidden="true">
                  ·
                </span>
                <span>
                  {countdown?.minutes ?? "--"}
                  <span className="ml-0.5 font-normal text-slate-body">m</span>
                </span>
                <span className="text-cool-stone" aria-hidden="true">
                  ·
                </span>
                <span className="text-tangerine-deep">
                  {countdown?.seconds ?? "--"}
                  <span className="ml-0.5 font-normal text-slate-body">d</span>
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-[#ece9e1] bg-warm-alabaster/70 px-3.5 py-2.5 text-xs">
              <span className="font-medium text-slate-body">
                Tayangan selesai
              </span>
              <span className="font-semibold text-cerulean-deep">
                Rekaman tersedia di YouTube
              </span>
            </div>
          )}

          <div className="mt-5 border-t border-whisper-border pt-4">
            {canDirectWatch ? (
              <a
                href={item.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => fireSilentAiUpdateRegistration(item.id)}
                className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                  isCompleted
                    ? "bg-cerulean-deep text-pure-white hover:bg-charcoal-ink"
                    : "bg-vibrant-tangerine text-pure-white hover:bg-tangerine-deep"
                }`}
              >
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                <span>{ctaLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onGatedClick(item)}
                className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                  isCompleted
                    ? "bg-cerulean-deep text-pure-white hover:bg-charcoal-ink"
                    : "bg-vibrant-tangerine text-pure-white hover:bg-tangerine-deep"
                }`}
              >
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                <span>{ctaLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
