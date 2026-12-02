"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin } from "lucide-react";
import {
  formatEventDate,
  formatEventTime,
  formatRupiah,
  getCategoryLabel,
} from "@/lib/format";
import {
  getEventBannerUrl,
  getLowestTierPricing,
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

interface LandingEventCardProps {
  event: EventRecord;
  variant?: "default" | "wide";
}

export function LandingEventCard({
  event,
  variant = "default",
}: LandingEventCardProps) {
  const [countdown, setCountdown] = useState<CountdownState | null>(null);

  useEffect(() => {
    setCountdown(getCountdownParts(event.start_at));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(event.start_at));
    }, 1_000);
    return () => window.clearInterval(timer);
  }, [event.start_at]);

  const {
    price: lowestPrice,
    originalPrice,
    discountPercent,
  } = getLowestTierPricing(event);
  const remainingSeats = getTotalRemainingSeats(event);
  const isOnline = event.format === "online";
  const isWide = variant === "wide";
  const posterSrc = getEventBannerUrl(event);
  const summaryText = event.subtitle?.trim() || event.description?.trim() || "";

  return (
    <article className="group flex h-full w-full flex-1 flex-col overflow-hidden rounded-[20px] border border-[#e7e5de] bg-pure-white shadow-[0_6px_22px_rgba(45,110,142,0.05)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-[#d4e3ec] hover:shadow-[0_18px_42px_rgba(45,110,142,0.11)]">
      {/* Clean Poster Image — Zero overlays */}
      <Link
        href={`/events/${event.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block w-full overflow-hidden bg-soft-mist/40 ${
          isWide ? "aspect-[16/9] sm:aspect-[2/1]" : "aspect-[16/9]"
        }`}
      >
        <Image
          src={posterSrc}
          alt={event.title}
          fill
          sizes={
            isWide
              ? "(max-width: 768px) 100vw, 50vw"
              : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          }
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Format / Location & Remaining Seats below poster */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-charcoal-ink">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
              }`}
            />
            <span
              className={
                isOnline ? "text-cerulean-deep" : "text-tangerine-deep"
              }
            >
              {isOnline
                ? event.category === "ai_update"
                  ? "YouTube Live"
                  : "Online"
                : "Tatap Muka"}
            </span>
            <span className="text-cool-stone" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-body">
              {isOnline
                ? getCategoryLabel(event.category)
                : (event.venue_city ?? "Offline")}
            </span>
          </span>

          <span className="shrink-0 tabular-nums font-medium text-slate-body">
            {remainingSeats > 0 ? `${remainingSeats} kursi tersisa` : "Kuota penuh"}
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-[18px] font-semibold leading-[1.38] tracking-[-0.01em] text-charcoal-ink">
          <Link
            href={`/events/${event.slug}`}
            className="transition-colors hover:text-cerulean-deep"
          >
            {event.title}
          </Link>
        </h3>

        {summaryText ? (
          <p className="mt-2 line-clamp-2 text-sm leading-[1.6] text-slate-body">
            {summaryText}
          </p>
        ) : null}

        {/* Unified bottom block so schedule, countdown, price, and CTA always align horizontally */}
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] font-medium text-slate-body">
            <span className="inline-flex items-center gap-1.5">
              <Calendar
                className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{formatEventDate(event.start_at)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{formatEventTime(event.start_at)}</span>
            </span>
            {!isOnline && event.venue_name ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin
                  className="h-3.5 w-3.5 shrink-0 text-tangerine-deep"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="truncate">{event.venue_name}</span>
              </span>
            ) : null}
          </div>

          {/* Clean single-row Countdown strip */}
          <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-[#ece9e1] bg-warm-alabaster/80 px-3.5 py-2.5 text-xs">
            <span className="shrink-0 font-medium text-slate-body">Mulai dalam</span>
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

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-whisper-border pt-4">
            <div>
              <span className="block text-[11px] font-medium text-slate-body">
                {lowestPrice === 0 ? "Biaya kelas" : "Mulai dari"}
              </span>
              {originalPrice ? (
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="tabular-nums text-[11px] text-cool-stone line-through">
                    {formatRupiah(originalPrice)}
                  </span>
                  {discountPercent ? (
                    <span className="rounded-full bg-soft-apricot px-1.5 py-0.5 text-[10px] font-bold text-tangerine-deep">
                      -{discountPercent}%
                    </span>
                  ) : null}
                </div>
              ) : null}
              <strong
                className={`block tabular-nums text-[17px] font-bold ${
                  lowestPrice === 0 ? "text-status-success" : "text-charcoal-ink"
                }`}
              >
                {lowestPrice === 0 ? "Gratis" : formatRupiah(lowestPrice)}
              </strong>
            </div>

            <Link
              href={`/events/${event.slug}`}
              aria-label={`Daftar ${event.title}`}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-vibrant-tangerine px-4 py-2 text-xs font-semibold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep"
            >
              <span>Daftar Sekarang</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
