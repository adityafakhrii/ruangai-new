import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin, Video } from "lucide-react";
import {
  formatEventDate,
  formatEventTime,
  formatRupiah,
  getCategoryLabel,
} from "@/lib/format";
import { getLowestTierPrice, getTotalRemainingSeats } from "@/lib/event-utils";
import type { EventRecord } from "@/types/database";

interface EventCardProps {
  event: EventRecord;
}

export function EventCard({ event }: EventCardProps) {
  const isOnline = event.format === "online";
  const lowestPrice = getLowestTierPrice(event);
  const remainingSeats = getTotalRemainingSeats(event);
  const isSoldOut = remainingSeats === 0;

  return (
    <article className="group flex flex-col justify-between rounded-lg border border-[#e9e6de] bg-pure-white p-5 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#d5e5ee] hover:shadow-[var(--shadow-card-hover)]">
      <div>
        {/* Signature format line: semantic dot + sentence-case typography, no decorative badges */}
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-charcoal-ink">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
              }`}
            />
            <span>{isOnline ? "Online" : "Offline"}</span>
            <span className="text-cool-stone" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-body">
              {getCategoryLabel(event.category)}
            </span>
          </span>

          <span className="tabular-nums text-xs font-medium text-slate-body">
            {isSoldOut ? "Kuota penuh" : `${remainingSeats} kursi tersisa`}
          </span>
        </div>

        {/* Clean visual band tinted gently by event format */}
        <div
          className={`mt-4 flex h-28 flex-col justify-between rounded-md px-4 py-3.5 ${
            isOnline ? "bg-[#eef7fb]" : "bg-[#fff1ea]"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-medium text-charcoal-ink/80">
            {isOnline ? (
              <Video
                className="h-4 w-4 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            ) : (
              <MapPin
                className="h-4 w-4 shrink-0 text-tangerine-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )}
            <span className="truncate">
              {isOnline
                ? (event.meeting_platform ?? "Zoom Meeting")
                : `${event.venue_name ?? "Lokasi tatap muka"}, ${event.venue_city ?? "Indonesia"}`}
            </span>
          </div>

          <p className="text-xs font-medium text-slate-body">
            Pemateri: {event.speaker_name ?? "Tim Praktisi RuangAI"}
          </p>
        </div>

        <h3 className="mt-4 line-clamp-2 text-[19px] font-semibold leading-snug text-charcoal-ink">
          <Link
            href={`/events/${event.slug}`}
            className="transition-colors duration-150 hover:text-cerulean-deep"
          >
            {event.title}
          </Link>
        </h3>

        {event.subtitle ? (
          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-slate-body">
            {event.subtitle}
          </p>
        ) : null}

        <dl className="mt-4 space-y-1.5 text-sm text-slate-body">
          <div className="flex items-center gap-2.5">
            <Calendar
              className="h-4 w-4 shrink-0 text-slate-body"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <dt className="sr-only">Tanggal</dt>
            <dd>{formatEventDate(event.start_at)}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock
              className="h-4 w-4 shrink-0 text-slate-body"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <dt className="sr-only">Waktu</dt>
            <dd className="tabular-nums">{formatEventTime(event.start_at)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-whisper-border pt-4">
        <div>
          <span className="block text-xs text-slate-body">
            {lowestPrice === 0 ? "Biaya kelas" : "Mulai dari"}
          </span>
          <span
            className={`tabular-nums text-base font-semibold ${
              lowestPrice === 0 ? "text-status-success" : "text-charcoal-ink"
            }`}
          >
            {lowestPrice === 0 ? "Gratis" : formatRupiah(lowestPrice)}
          </span>
        </div>

        <Link
          href={`/events/${event.slug}`}
          aria-label={`Daftar ${event.title}`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-4 py-2 text-sm font-semibold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep"
        >
          <span>Daftar</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
