import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin, Radio, Video } from "lucide-react";
import {
  formatEventDate,
  formatEventTime,
  formatRupiah,
  getCategoryLabel,
} from "@/lib/format";
import {
  getEventBannerUrl,
  getLowestTierPrice,
  getTotalRemainingSeats,
} from "@/lib/event-utils";
import type { EventRecord } from "@/types/database";

interface EventCardProps {
  event: EventRecord;
}

export function EventCard({ event }: EventCardProps) {
  const isOnline = event.format === "online";
  const lowestPrice = getLowestTierPrice(event);
  const remainingSeats = getTotalRemainingSeats(event);
  const isSoldOut = remainingSeats === 0;
  const posterSrc = getEventBannerUrl(event);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[20px] border border-[#e9e6de] bg-pure-white shadow-[0_4px_18px_rgba(45,110,142,0.04)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#d5e5ee] hover:shadow-[var(--shadow-card-hover)]">
      {/* Full-bleed 16:9 Event Poster */}
      <Link
        href={`/events/${event.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[16/9] w-full overflow-hidden bg-soft-mist/40"
      >
        <Image
          src={posterSrc}
          alt={event.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-charcoal-ink/70 via-charcoal-ink/15 to-transparent" />

        {/* Format + Category Pill */}
        <span
          className={`absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-pure-white px-3 py-1 text-[11px] font-semibold shadow-sm ${
            isOnline ? "text-cerulean-deep" : "text-tangerine-deep"
          }`}
        >
          {isOnline ? (
            event.category === "ai_update" ? (
              <Radio className="h-3 w-3" strokeWidth={2} />
            ) : (
              <Video className="h-3 w-3" strokeWidth={2} />
            )
          ) : (
            <MapPin className="h-3 w-3" strokeWidth={2} />
          )}
          <span>
            {isOnline ? "Online" : "Offline"} · {getCategoryLabel(event.category)}
          </span>
        </span>

        {/* Bottom location / speaker overlay */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs text-pure-white">
          <span className="truncate font-medium drop-shadow-sm">
            {isOnline
              ? (event.speaker_name ?? "Tim Praktisi RuangAI")
              : `${event.venue_city ?? "Indonesia"} · ${event.speaker_name ?? "Mentor RuangAI"}`}
          </span>
          <span className="shrink-0 rounded-full bg-charcoal-ink/55 px-2.5 py-0.5 text-[11px] font-medium tabular-nums backdrop-blur-xs">
            {isSoldOut ? "Penuh" : `${remainingSeats} kursi`}
          </span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="line-clamp-2 text-[18px] font-semibold leading-[1.38] tracking-[-0.01em] text-charcoal-ink">
            <Link
              href={`/events/${event.slug}`}
              className="transition-colors duration-150 hover:text-cerulean-deep"
            >
              {event.title}
            </Link>
          </h3>

          {event.subtitle ? (
            <p className="mt-2 line-clamp-2 text-sm leading-[1.6] text-slate-body">
              {event.subtitle}
            </p>
          ) : null}

          <dl className="mt-4 space-y-1.5 text-[13px] font-medium text-slate-body">
            <div className="flex items-center gap-2">
              <Calendar
                className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <dt className="sr-only">Tanggal</dt>
              <dd>{formatEventDate(event.start_at)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <dt className="sr-only">Waktu</dt>
              <dd className="tabular-nums">{formatEventTime(event.start_at)}</dd>
            </div>
            {!isOnline && event.venue_name ? (
              <div className="flex items-center gap-2">
                <MapPin
                  className="h-3.5 w-3.5 shrink-0 text-tangerine-deep"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <dt className="sr-only">Lokasi</dt>
                <dd className="truncate">
                  {event.venue_name}, {event.venue_city}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-whisper-border pt-4">
          <div>
            <span className="block text-[11px] font-medium text-slate-body">
              {lowestPrice === 0 ? "Biaya kelas" : "Mulai dari"}
            </span>
            <span
              className={`tabular-nums text-[17px] font-bold ${
                lowestPrice === 0 ? "text-status-success" : "text-charcoal-ink"
              }`}
            >
              {lowestPrice === 0 ? "Gratis" : formatRupiah(lowestPrice)}
            </span>
          </div>

          <Link
            href={`/events/${event.slug}`}
            aria-label={`Daftar ${event.title}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-4 py-2 text-xs font-semibold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep"
          >
            <span>Daftar</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
