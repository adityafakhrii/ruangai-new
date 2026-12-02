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

interface EventCardProps {
  event: EventRecord;
}

export function EventCard({ event }: EventCardProps) {
  const isOnline = event.format === "online";
  const {
    price: lowestPrice,
    originalPrice,
    discountPercent,
  } = getLowestTierPricing(event);
  const remainingSeats = getTotalRemainingSeats(event);
  const isSoldOut = remainingSeats === 0;
  const posterSrc = getEventBannerUrl(event);
  const summaryText = event.subtitle?.trim() || event.description?.trim() || "";

  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-[20px] border border-[#e9e6de] bg-pure-white shadow-[0_4px_18px_rgba(45,110,142,0.04)] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-[#d5e5ee] hover:shadow-[var(--shadow-card-hover)]">
      {/* Clean 16:9 Event Poster — Zero overlays */}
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
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div>
          {/* Format / Location & Remaining Seats below poster */}
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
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
                {isOnline ? "Online" : "Tatap Muka"}
              </span>
              <span className="text-cool-stone" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-body">
                {getCategoryLabel(event.category)}
              </span>
            </span>

            <span className="shrink-0 tabular-nums font-medium text-slate-body">
              {isSoldOut ? "Kuota penuh" : `${remainingSeats} kursi tersisa`}
            </span>
          </div>

          <h3 className="mt-2.5 line-clamp-2 text-[18px] font-semibold leading-[1.38] tracking-[-0.01em] text-charcoal-ink">
            <Link
              href={`/events/${event.slug}`}
              className="transition-colors duration-150 hover:text-cerulean-deep"
            >
              {event.title}
            </Link>
          </h3>

          {summaryText ? (
            <p className="mt-2 line-clamp-2 text-sm leading-[1.6] text-slate-body">
              {summaryText}
            </p>
          ) : null}
        </div>

        {/* Unified bottom block so schedule, price, and CTA align cleanly across cards */}
        <div className="mt-auto pt-4">
          <dl className="space-y-1.5 text-[13px] font-medium text-slate-body">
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
                  {event.venue_name}
                  {event.venue_city ? `, ${event.venue_city}` : ""}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-whisper-border pt-4">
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
              <span
                className={`block tabular-nums text-[17px] font-bold ${
                  lowestPrice === 0 ? "text-status-success" : "text-charcoal-ink"
                }`}
              >
                {lowestPrice === 0 ? "Gratis" : formatRupiah(lowestPrice)}
              </span>
            </div>

            <Link
              href={`/events/${event.slug}`}
              aria-label={`Daftar ${event.title}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-4 py-2 text-xs font-semibold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep"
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
      </div>
    </article>
  );
}
