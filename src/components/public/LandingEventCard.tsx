"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, MapPin, Radio, Sparkles, Video } from "lucide-react";
import {
  formatEventDate,
  formatEventTime,
  formatRupiah,
  getCategoryLabel,
} from "@/lib/format";
import { getLowestTierPrice, getTotalRemainingSeats } from "@/lib/event-utils";
import type { EventRecord } from "@/types/database";

interface CountdownState {
  days: string;
  hours: string;
  minutes: string;
}

function getCountdownParts(iso: string): CountdownState {
  const diff = Math.max(0, new Date(iso).getTime() - Date.now());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
  };
}

function getPosterTheme(event: EventRecord) {
  if (event.format === "offline") {
    return {
      surface: "bg-[#FFE4D7]",
      accent: "text-[#D95314]",
      tagBg: "bg-pure-white text-[#D95314]",
      tagText: "TATAP MUKA",
      shortHeadline: event.venue_city
        ? `WORKSHOP ${event.venue_city.toUpperCase()}`
        : "WORKSHOP OFFLINE",
    };
  }
  if (event.category === "bootcamp") {
    return {
      surface: "bg-[#2D6E8E]",
      accent: "text-[#C9E5F0]",
      tagBg: "bg-pure-white/15 text-pure-white",
      tagText: "INTENSIVE CLASS",
      shortHeadline: "AI WORKFLOW & PRAKTIK",
      dark: true,
    };
  }
  if (event.category === "ai_update") {
    return {
      surface: "bg-[#E2F1F8]",
      accent: "text-[#2D6E8E]",
      tagBg: "bg-pure-white text-[#2D6E8E]",
      tagText: "LIVE VIA ZOOM",
      shortHeadline: "THE WEEK IN AI",
    };
  }
  return {
    surface: "bg-[#C9E5F0]",
    accent: "text-[#2D6E8E]",
    tagBg: "bg-pure-white text-[#2D6E8E]",
    tagText: "LIVE ONLINE",
    shortHeadline: "AI UNTUK MASA DEPAN",
  };
}

export function LandingEventCard({ event }: { event: EventRecord }) {
  const [countdown, setCountdown] = useState<CountdownState | null>(null);

  useEffect(() => {
    setCountdown(getCountdownParts(event.start_at));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(event.start_at));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [event.start_at]);

  const theme = getPosterTheme(event);
  const lowestPrice = getLowestTierPrice(event);
  const remainingSeats = getTotalRemainingSeats(event);
  const isOnline = event.format === "online";

  return (
    <article className="flex flex-col overflow-hidden rounded-[18px] border border-[#e7e5de] bg-pure-white shadow-[0_6px_22px_rgba(45,110,142,0.06)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(45,110,142,0.12)]">
      {/* v7-inspired Event Poster Header in Official RuangAI Palette */}
      <div
        className={`relative mx-3 mt-3 flex h-[156px] flex-col justify-between overflow-hidden rounded-[12px] p-3.5 ${theme.surface}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-bold tracking-wide ${
              theme.dark ? "text-pure-white/90" : "text-charcoal-ink"
            }`}
          >
            RUANGAI{" "}
            <span className={theme.dark ? "text-[#C9E5F0]" : "text-slate-body"}>
              {getCategoryLabel(event.category)}
            </span>
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${theme.tagBg}`}
          >
            {theme.tagText}
          </span>
        </div>

        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p
              className={`font-display text-lg font-extrabold leading-tight tracking-tight ${
                theme.dark ? "text-pure-white" : "text-charcoal-ink"
              }`}
            >
              {theme.shortHeadline}
            </p>
            <p
              className={`mt-1 line-clamp-1 text-xs ${
                theme.dark ? "text-[#C9E5F0]" : "text-charcoal-ink/75"
              }`}
            >
              {event.speaker_name ?? "Tim Praktisi RuangAI"}
            </p>
          </div>
          <span
            aria-hidden="true"
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
              theme.dark
                ? "bg-pure-white/15 text-pure-white"
                : "bg-pure-white/80 text-cerulean-deep"
            }`}
          >
            {isOnline ? (
              event.category === "ai_update" ? (
                <Radio className="h-5 w-5" strokeWidth={1.75} />
              ) : (
                <Video className="h-5 w-5" strokeWidth={1.75} />
              )
            ) : (
              <MapPin
                className="h-5 w-5 text-tangerine-deep"
                strokeWidth={1.75}
              />
            )}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span
            className={`font-bold ${
              isOnline ? "text-cerulean-deep" : "text-tangerine-deep"
            }`}
          >
            {getCategoryLabel(event.category)} ·{" "}
            {isOnline ? "Online" : event.venue_city ?? "Offline"}
          </span>
          <span className="tabular-nums text-slate-body">
            {remainingSeats} kursi
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 text-[17px] font-bold leading-snug text-charcoal-ink">
          <Link
            href={`/events/${event.slug}`}
            className="transition-colors hover:text-cerulean-deep"
          >
            {event.title}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-body">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
            {formatEventDate(event.start_at)}
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
            {formatEventTime(event.start_at)}
          </span>
        </div>

        {/* v7-inspired Countdown strip */}
        <div className="mt-4 rounded-[10px] bg-warm-alabaster px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[10px] font-bold text-slate-body">
            <Sparkles className="h-3 w-3 text-vibrant-tangerine" aria-hidden="true" />
            <span>Acara dimulai dalam</span>
          </p>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums text-charcoal-ink">
            <span className="text-base font-extrabold">
              {countdown?.days ?? "--"}
            </span>
            <span className="text-[10px] font-semibold text-slate-body">
              Hari
            </span>
            <span className="text-base font-extrabold">
              {countdown?.hours ?? "--"}
            </span>
            <span className="text-[10px] font-semibold text-slate-body">
              Jam
            </span>
            <span className="text-base font-extrabold">
              {countdown?.minutes ?? "--"}
            </span>
            <span className="text-[10px] font-semibold text-slate-body">
              Menit
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-whisper-border pt-4">
          <div className="mt-1">
            <span className="block text-[11px] text-slate-body">
              {lowestPrice === 0 ? "Biaya kelas" : "Mulai dari"}
            </span>
            <strong
              className={`tabular-nums text-[17px] font-extrabold ${
                lowestPrice === 0 ? "text-status-success" : "text-charcoal-ink"
              }`}
            >
              {lowestPrice === 0 ? "Gratis" : formatRupiah(lowestPrice)}
            </strong>
          </div>

          <Link
            href={`/events/${event.slug}`}
            aria-label={`Daftar ${event.title}`}
            className="mt-1 inline-flex min-h-10 items-center justify-center rounded-full bg-vibrant-tangerine px-4 py-2 text-xs font-bold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep"
          >
            Daftar Sekarang
          </Link>
        </div>
      </div>
    </article>
  );
}
