"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LandingEventCard } from "@/components/public/LandingEventCard";
import type { EventRecord } from "@/types/database";

type TabCategory = "all" | "webinar" | "workshop";

export function LandingEventsUnified({ events }: { events: EventRecord[] }) {
  const [tab, setTab] = useState<TabCategory>("all");

  const visibleEvents = useMemo(() => {
    const list =
      tab === "all" ? events : events.filter((ev) => ev.category === tab);
    return list.slice(0, 6);
  }, [events, tab]);

  const webinarCount = useMemo(
    () => events.filter((e) => e.category === "webinar").length,
    [events],
  );
  const workshopCount = useMemo(
    () => events.filter((e) => e.category === "workshop").length,
    [events],
  );

  return (
    <div>
      {/* Category Filter Tabs: Webinar & Workshop */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter kategori event"
          className="inline-flex rounded-full border border-[#e3e0d8] bg-warm-alabaster p-1"
        >
          {(
            [
              { id: "all", label: `Semua (${events.length})` },
              { id: "webinar", label: `Webinar (${webinarCount})` },
              { id: "workshop", label: `Workshop (${workshopCount})` },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`min-h-10 cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "bg-cerulean-deep text-pure-white shadow-xs"
                    : "text-slate-body hover:text-charcoal-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <Link
          href={tab === "all" ? "/events" : `/events?category=${tab}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
        >
          <span>Lihat semua jadwal event</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      {visibleEvents.length > 0 ? (
        <div
          data-stagger-group
          className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {visibleEvents.map((event) => (
            <div key={event.id} data-stagger-item className="flex">
              <div className="flex w-full flex-col">
                <LandingEventCard event={event} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-[#e7e5de] bg-warm-alabaster/60 px-6 py-12 text-center text-sm text-slate-body">
          Belum ada jadwal event untuk kategori ini saat ini.
        </div>
      )}

      <div className="mt-10 text-center">
        <Link
          href={tab === "all" ? "/events" : `/events?category=${tab}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-soft-mist px-6 py-2.5 text-sm font-semibold text-cerulean-deep transition-colors hover:bg-cerulean-sky/50"
        >
          <span>Jelajahi semua jadwal event</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
