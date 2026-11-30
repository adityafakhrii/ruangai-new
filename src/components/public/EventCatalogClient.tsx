"use client";

import { useMemo, useState } from "react";
import { Search, RotateCcw } from "lucide-react";
import { EventCard } from "@/components/public/EventCard";
import {
  CustomSelect,
  type SelectOption,
} from "@/components/ui/CustomSelect";
import { getLowestTierPrice, getTotalRemainingSeats } from "@/lib/event-utils";
import type { EventCategory, EventFormat, EventRecord } from "@/types/database";

interface EventCatalogClientProps {
  events: EventRecord[];
  initialFormat?: "all" | EventFormat;
  initialCategory?: "all" | EventCategory;
}

type SortOption = "soonest" | "lowest_price" | "fewest_seats";

const CATEGORY_OPTIONS: Array<SelectOption<"all" | EventCategory>> = [
  { value: "all", label: "Semua kategori" },
  { value: "webinar", label: "Webinar" },
  { value: "bootcamp", label: "Bootcamp" },
  { value: "ai_update", label: "AI Update" },
  { value: "workshop", label: "Workshop" },
];

const SORT_OPTIONS: Array<SelectOption<SortOption>> = [
  { value: "soonest", label: "Jadwal terdekat" },
  { value: "lowest_price", label: "Harga terendah" },
  { value: "fewest_seats", label: "Kursi paling terbatas" },
];

export function EventCatalogClient({
  events,
  initialFormat = "all",
  initialCategory = "all",
}: EventCatalogClientProps) {
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState<"all" | EventFormat>(initialFormat);
  const [category, setCategory] = useState<"all" | EventCategory>(
    initialCategory,
  );
  const [sortBy, setSortBy] = useState<SortOption>("soonest");

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = events.filter((event) => {
      if (format !== "all" && event.format !== format) return false;
      if (category !== "all" && event.category !== category) return false;

      if (q) {
        const haystack = [
          event.title,
          event.subtitle ?? "",
          event.speaker_name ?? "",
          event.venue_city ?? "",
          event.venue_name ?? "",
          event.category,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "lowest_price") {
        return getLowestTierPrice(a) - getLowestTierPrice(b);
      }
      if (sortBy === "fewest_seats") {
        return getTotalRemainingSeats(a) - getTotalRemainingSeats(b);
      }
      return new Date(a.start_at).getTime() - new Date(b.start_at).getTime();
    });
  }, [events, query, format, category, sortBy]);

  const hasActiveFilter =
    query.trim() !== "" || format !== "all" || category !== "all";

  function handleReset() {
    setQuery("");
    setFormat("all");
    setCategory("all");
    setSortBy("soonest");
  }

  return (
    <div>
      {/* Filter Toolbar with Custom RuangAI Controls */}
      <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <label
              htmlFor="catalog-search"
              className="block text-sm font-medium text-charcoal-ink"
            >
              Cari event
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-body"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Topik, kota, atau pemateri"
                className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-10 pr-4 text-sm text-charcoal-ink placeholder:text-cool-stone transition-[border-color,box-shadow] duration-150 hover:border-cerulean-sky focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <span
              id="format-filter-label"
              className="block text-sm font-medium text-charcoal-ink"
            >
              Format
            </span>
            <div
              role="radiogroup"
              aria-labelledby="format-filter-label"
              className="mt-1.5 grid min-h-[48px] grid-cols-3 rounded-[10px] border border-[#dcdfe4] bg-warm-alabaster p-0.5"
            >
              {(
                [
                  { value: "all", label: "Semua" },
                  { value: "online", label: "Online" },
                  { value: "offline", label: "Offline" },
                ] as const
              ).map((opt) => {
                const selected = format === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setFormat(opt.value)}
                    className={`min-h-11 cursor-pointer rounded-[8px] text-sm font-medium transition-colors duration-150 ${
                      selected
                        ? "bg-pure-white font-semibold text-cerulean-deep shadow-xs"
                        : "text-slate-body hover:text-charcoal-ink"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4">
            <CustomSelect
              id="catalog-category"
              label="Kategori"
              value={category}
              options={CATEGORY_OPTIONS}
              onChange={setCategory}
            />

            <CustomSelect
              id="catalog-sort"
              label="Urutkan"
              value={sortBy}
              options={SORT_OPTIONS}
              onChange={setSortBy}
            />
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-body">
        <p aria-live="polite" className="tabular-nums">
          Menampilkan {filteredEvents.length} dari {events.length} event
        </p>

        {hasActiveFilter ? (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Reset filter</span>
          </button>
        ) : null}
      </div>

      {filteredEvents.length > 0 ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-[#e6e3db] bg-pure-white px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-charcoal-ink">
            Tidak ada event yang cocok dengan filter ini
          </h2>
          <p className="mx-auto mt-2 max-w-[46ch] text-sm text-slate-body">
            Coba ubah kata kunci pencarian atau pilih format dan kategori lain untuk melihat seluruh jadwal RuangAI.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-6 inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-cerulean-deep px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
          >
            Tampilkan semua event
          </button>
        </div>
      )}
    </div>
  );
}
