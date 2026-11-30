"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EventCard } from "@/components/public/EventCard";
import type { EventFormat, EventRecord } from "@/types/database";

interface HomeCatalogSectionProps {
  events: EventRecord[];
}

export function HomeCatalogSection({ events }: HomeCatalogSectionProps) {
  const [format, setFormat] = useState<"all" | EventFormat>("all");

  const filtered =
    format === "all"
      ? events.slice(0, 6)
      : events.filter((item) => item.format === format).slice(0, 6);

  return (
    <section
      id="katalog"
      className="border-y border-[#ebe8e0] bg-pure-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1160px] px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-charcoal-ink sm:text-[36px]">
              Event yang akan datang
            </h2>
            <p className="mt-2.5 max-w-[54ch] text-base text-slate-body">
              Pilih kelas online bersama praktisi atau workshop tatap muka sesuai kebutuhan belajarmu.
            </p>
          </div>

          {/* Connected segmented selection control (anti-slop: non-button-wall filter) */}
          <div
            role="radiogroup"
            aria-label="Filter format event"
            className="inline-flex self-start rounded-full border border-[#e3e0d8] bg-warm-alabaster p-1 md:self-auto"
          >
            {(
              [
                { value: "all", label: "Semua" },
                { value: "online", label: "Online" },
                { value: "offline", label: "Offline" },
              ] as const
            ).map((option) => {
              const selected = format === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setFormat(option.value)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    selected
                      ? "bg-pure-white font-semibold text-charcoal-ink shadow-xs"
                      : "text-slate-body hover:text-charcoal-ink"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        <div className="mt-10 flex justify-center sm:justify-start">
          <Link
            href={format === "all" ? "/events" : `/events?format=${format}`}
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
          >
            <span>Buka katalog lengkap dengan pencarian dan filter</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
