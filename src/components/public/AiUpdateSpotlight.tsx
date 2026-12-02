"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Check, Clock } from "lucide-react";
import {
  formatEventDate,
  formatEventTime,
  formatRupiah,
} from "@/lib/format";
import {
  getEventBannerUrl,
  getLowestTierPrice,
  getTotalRemainingSeats,
} from "@/lib/event-utils";
import type { EventRecord } from "@/types/database";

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

export function AiUpdateSpotlight({ event }: { event: EventRecord }) {
  const [countdown, setCountdown] = useState<CountdownState | null>(null);

  useEffect(() => {
    setCountdown(getCountdownParts(event.start_at));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(event.start_at));
    }, 1_000);
    return () => window.clearInterval(timer);
  }, [event.start_at]);

  const lowestPrice = getLowestTierPrice(event);
  const remainingSeats = getTotalRemainingSeats(event);
  const highlights = event.learning_points.slice(0, 3);
  const posterSrc = getEventBannerUrl(event);

  return (
    <article className="group grid overflow-hidden rounded-[24px] border border-[#e7e5de] bg-warm-alabaster/45 shadow-[0_10px_34px_rgba(45,110,142,0.06)] lg:grid-cols-12">
      {/* Clean Left Poster Visual — Zero overlays */}
      <Link
        href={`/events/${event.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block min-h-[260px] overflow-hidden bg-soft-mist/40 sm:min-h-[320px] lg:col-span-6 lg:min-h-[380px]"
      >
        <Image
          src={posterSrc}
          alt={event.title}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      {/* Right Editorial Briefing Details */}
      <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-cerulean-deep"
              />
              <span className="text-cerulean-deep">Online</span>
              <span className="text-cool-stone" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-body">
                {event.meeting_platform ?? "Zoom Meeting"}
              </span>
            </span>

            <span className="tabular-nums font-medium text-slate-body">
              {remainingSeats > 0
                ? `${remainingSeats} kursi tersisa`
                : "Kuota penuh"}
            </span>
          </div>

          <h3 className="mt-3 text-2xl font-bold leading-[1.28] tracking-[-0.015em] text-charcoal-ink sm:text-[26px]">
            <Link
              href={`/events/${event.slug}`}
              className="transition-colors hover:text-cerulean-deep"
            >
              {event.title}
            </Link>
          </h3>

          {event.subtitle ? (
            <p className="mt-3 text-[15px] leading-[1.68] text-slate-body">
              {event.subtitle}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-medium text-slate-body">
            <span className="inline-flex items-center gap-1.5">
              <Calendar
                className="h-4 w-4 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{formatEventDate(event.start_at)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock
                className="h-4 w-4 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{formatEventTime(event.start_at)}</span>
            </span>
          </div>

          {highlights.length > 0 ? (
            <ul className="mt-5 space-y-2.5">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-charcoal-ink/90"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-soft-mist text-cerulean-deep">
                    <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mt-7 space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e7e5de] bg-pure-white px-4 py-3 text-xs">
            <span className="font-medium text-slate-body">
              Sesi live dimulai dalam
            </span>
            <div className="flex items-center gap-2 tabular-nums font-bold text-charcoal-ink">
              <span>
                {countdown?.days ?? "--"}{" "}
                <span className="font-medium text-slate-body">Hari</span>
              </span>
              <span className="text-cool-stone" aria-hidden="true">
                ·
              </span>
              <span>
                {countdown?.hours ?? "--"}{" "}
                <span className="font-medium text-slate-body">Jam</span>
              </span>
              <span className="text-cool-stone" aria-hidden="true">
                ·
              </span>
              <span>
                {countdown?.minutes ?? "--"}{" "}
                <span className="font-medium text-slate-body">Menit</span>
              </span>
              <span className="text-cool-stone" aria-hidden="true">
                ·
              </span>
              <span className="text-tangerine-deep">
                {countdown?.seconds ?? "--"}{" "}
                <span className="font-medium text-slate-body">Detik</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-whisper-border pt-4">
            <div>
              <span className="block text-xs font-medium text-slate-body">
                {lowestPrice === 0 ? "Biaya kelas" : "Mulai dari"}
              </span>
              <strong
                className={`tabular-nums text-xl font-bold ${
                  lowestPrice === 0 ? "text-status-success" : "text-charcoal-ink"
                }`}
              >
                {lowestPrice === 0 ? "Gratis" : formatRupiah(lowestPrice)}
              </strong>
            </div>

            <Link
              href={`/events/${event.slug}`}
              aria-label={`Daftar ${event.title}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-2.5 text-sm font-semibold text-pure-white shadow-[0_8px_20px_rgba(249,110,43,0.2)] transition-colors duration-150 hover:bg-tangerine-deep"
            >
              <span>Daftar Sekarang</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
