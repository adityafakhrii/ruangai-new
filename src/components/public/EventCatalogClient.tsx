"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { EventCard } from "@/components/public/EventCard";
import {
  CustomSelect,
  type SelectOption,
} from "@/components/ui/CustomSelect";
import { getLowestTierPrice, getTotalRemainingSeats } from "@/lib/event-utils";
import type { EventCategory, EventFormat, EventRecord } from "@/types/database";

export type PricingFilter = "all" | "free" | "paid";

interface EventCatalogClientProps {
  events: EventRecord[];
  initialFormat?: "all" | EventFormat;
  initialCategory?: "all" | EventCategory;
  initialPricing?: PricingFilter;
}

type SortOption = "soonest" | "lowest_price" | "fewest_seats";

const EVENTS_PER_PAGE = 20;

const FORMAT_OPTIONS: Array<{ value: "all" | EventFormat; label: string }> = [
  { value: "all", label: "Semua format" },
  { value: "online", label: "Online" },
  { value: "offline", label: "Tatap Muka" },
];

const PRICING_OPTIONS: Array<{ value: PricingFilter; label: string }> = [
  { value: "all", label: "Semua biaya" },
  { value: "free", label: "Gratis" },
  { value: "paid", label: "Berbayar" },
];

const CATEGORY_OPTIONS: Array<{ value: "all" | EventCategory; label: string }> = [
  { value: "all", label: "Semua kategori" },
  { value: "webinar", label: "Webinar" },
  { value: "workshop", label: "Workshop" },
];

const SORT_OPTIONS: Array<SelectOption<SortOption>> = [
  { value: "soonest", label: "Jadwal terdekat" },
  { value: "lowest_price", label: "Harga terendah" },
  { value: "fewest_seats", label: "Kursi paling terbatas" },
];

const CATEGORY_LABELS: Record<EventCategory, string> = {
  webinar: "Webinar",
  workshop: "Workshop",
  bootcamp: "Bootcamp",
  ai_update: "AI Update",
};

export function EventCatalogClient({
  events,
  initialFormat = "all",
  initialCategory = "all",
  initialPricing = "all",
}: EventCatalogClientProps) {
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState<"all" | EventFormat>(initialFormat);
  const [pricing, setPricing] = useState<PricingFilter>(initialPricing);
  const [category, setCategory] = useState<"all" | EventCategory>(
    initialCategory,
  );
  const [sortBy, setSortBy] = useState<SortOption>("soonest");
  const [currentPage, setCurrentPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);

  const filterPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        filterPopoverRef.current &&
        !filterPopoverRef.current.contains(event.target as Node)
      ) {
        setFilterOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setFilterOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [filterOpen]);

  const activeFilterCount =
    (format !== "all" ? 1 : 0) +
    (pricing !== "all" ? 1 : 0) +
    (category !== "all" ? 1 : 0);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = events.filter((event) => {
      if (format !== "all" && event.format !== format) return false;
      if (category === "webinar" && event.category !== "webinar" && event.category !== "ai_update") return false;
      if (category === "workshop" && event.category !== "workshop" && event.category !== "bootcamp") return false;

      if (pricing !== "all") {
        const lowestPrice = getLowestTierPrice(event);
        if (pricing === "free" && lowestPrice > 0) return false;
        if (pricing === "paid" && lowestPrice <= 0) return false;
      }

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
  }, [events, query, format, pricing, category, sortBy]);

  const hasActiveFilter = query.trim() !== "" || activeFilterCount > 0;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEvents.length / EVENTS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedEvents = useMemo(() => {
    const start = (safePage - 1) * EVENTS_PER_PAGE;
    return filteredEvents.slice(start, start + EVENTS_PER_PAGE);
  }, [filteredEvents, safePage]);

  function handleReset() {
    setQuery("");
    setFormat("all");
    setPricing("all");
    setCategory("all");
    setSortBy("soonest");
    setCurrentPage(1);
  }

  function handleResetFiltersOnly() {
    setFormat("all");
    setPricing("all");
    setCategory("all");
    setCurrentPage(1);
  }

  function handlePageChange(nextPage: number) {
    setCurrentPage(nextPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const activeChips: Array<{ id: string; label: string; onClear: () => void }> =
    [];
  if (format !== "all") {
    activeChips.push({
      id: "format",
      label: format === "online" ? "Format: Online" : "Format: Tatap Muka",
      onClear: () => {
        setFormat("all");
        setCurrentPage(1);
      },
    });
  }
  if (pricing !== "all") {
    activeChips.push({
      id: "pricing",
      label: pricing === "free" ? "Biaya: Gratis" : "Biaya: Berbayar",
      onClear: () => {
        setPricing("all");
        setCurrentPage(1);
      },
    });
  }
  if (category !== "all") {
    activeChips.push({
      id: "category",
      label: `Kategori: ${CATEGORY_LABELS[category]}`,
      onClear: () => {
        setCategory("all");
        setCurrentPage(1);
      },
    });
  }

  return (
    <div>
      {/* Compact Unified Toolbar: Search + Multi-Criteria Filter Button + Sort */}
      <div className="rounded-2xl border border-[#e6e3db] bg-pure-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          {/* Search */}
          <div className="flex-1">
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
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Topik, kota, atau nama mentor"
                className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-10 pr-4 text-sm text-charcoal-ink placeholder:text-cool-stone transition-[border-color,box-shadow] duration-150 hover:border-cerulean-sky focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            {/* Unified Multi-Criteria Filter Popover */}
            <div ref={filterPopoverRef} className="relative">
              <span className="block text-sm font-medium text-charcoal-ink">
                Saring jadwal
              </span>
              <button
                type="button"
                aria-expanded={filterOpen}
                aria-haspopup="dialog"
                onClick={() => setFilterOpen((prev) => !prev)}
                className={`mt-1.5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border px-4 text-sm font-semibold transition-colors sm:w-auto sm:min-w-[148px] ${
                  filterOpen || activeFilterCount > 0
                    ? "border-cerulean-deep bg-soft-mist/45 text-cerulean-deep"
                    : "border-[#dcdfe4] bg-pure-white text-charcoal-ink hover:border-cerulean-sky hover:text-cerulean-deep"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Filter</span>
                {activeFilterCount > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-cerulean-deep px-1.5 text-[11px] font-bold tabular-nums text-pure-white">
                    {activeFilterCount}
                  </span>
                ) : null}
              </button>

              {filterOpen ? (
                <>
                  <div
                    aria-hidden="true"
                    onClick={() => setFilterOpen(false)}
                    className="fixed inset-0 z-40 bg-charcoal-ink/35 backdrop-blur-[1px] sm:hidden"
                  />
                  <div
                    role="dialog"
                    aria-label="Filter jadwal event"
                    className="fixed inset-x-0 bottom-0 z-50 max-h-[84dvh] overflow-y-auto rounded-t-3xl border-t border-[#e3e0d8] bg-pure-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-16px_48px_rgba(34,44,52,0.2)] sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-[calc(100%+10px)] sm:z-30 sm:max-h-none sm:w-[400px] sm:overflow-visible sm:rounded-2xl sm:border sm:p-5 sm:shadow-[0_20px_50px_rgba(34,44,52,0.16)]"
                  >
                    <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#dcd9d0] sm:hidden" aria-hidden="true" />
                    <div className="flex items-center justify-between border-b border-[#efede7] pb-3">
                      <div>
                        <p className="text-sm font-bold text-charcoal-ink">
                          Filter Event
                        </p>
                        <p className="text-xs text-slate-body">
                          Kombinasikan format, biaya, dan kategori sekaligus.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFilterOpen(false)}
                        aria-label="Tutup panel filter"
                        className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-[#e3e7ec] text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                  <div className="mt-4 space-y-5">
                    {/* Format */}
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-slate-body">
                        Format pelaksanaan
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {FORMAT_OPTIONS.map((opt) => {
                          const selected = format === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setFormat(opt.value);
                                setCurrentPage(1);
                              }}
                              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                                selected
                                  ? "border-cerulean-deep bg-cerulean-deep text-pure-white"
                                  : "border-[#dcdfe4] bg-warm-alabaster/70 text-charcoal-ink hover:border-cerulean-sky hover:bg-pure-white"
                              }`}
                            >
                              {selected ? (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : null}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Biaya */}
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-slate-body">
                        Biaya pendaftaran
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {PRICING_OPTIONS.map((opt) => {
                          const selected = pricing === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setPricing(opt.value);
                                setCurrentPage(1);
                              }}
                              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                                selected
                                  ? "border-cerulean-deep bg-cerulean-deep text-pure-white"
                                  : "border-[#dcdfe4] bg-warm-alabaster/70 text-charcoal-ink hover:border-cerulean-sky hover:bg-pure-white"
                              }`}
                            >
                              {selected ? (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : null}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Kategori */}
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-slate-body">
                        Kategori program
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {CATEGORY_OPTIONS.map((opt) => {
                          const selected = category === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setCategory(opt.value);
                                setCurrentPage(1);
                              }}
                              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                                selected
                                  ? "border-cerulean-deep bg-cerulean-deep text-pure-white"
                                  : "border-[#dcdfe4] bg-warm-alabaster/70 text-charcoal-ink hover:border-cerulean-sky hover:bg-pure-white"
                              }`}
                            >
                              {selected ? (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : null}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Popover Footer */}
                  <div className="mt-5 flex items-center justify-between border-t border-[#efede7] pt-4">
                    <button
                      type="button"
                      disabled={activeFilterCount === 0}
                      onClick={handleResetFiltersOnly}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 px-2 text-xs font-semibold text-slate-body transition-colors hover:text-charcoal-ink disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset pilihan</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFilterOpen(false)}
                      className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-vibrant-tangerine px-5 py-2 text-xs font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
                    >
                      Lihat {filteredEvents.length} event
                    </button>
                  </div>
                </div>
                </>
              ) : null}
            </div>

            {/* Sort */}
            <div className="sm:w-[215px]">
              <CustomSelect
                id="catalog-sort"
                label="Urutkan"
                value={sortBy}
                options={SORT_OPTIONS}
                onChange={(val) => {
                  setSortBy(val);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#efede7] pt-3.5">
            <span className="text-xs font-medium text-slate-body">
              Filter aktif:
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={chip.onClear}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-soft-mist/70 px-3 py-1 text-xs font-semibold text-cerulean-deep transition-colors hover:bg-soft-mist"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : null}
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
            <span>Reset semua filter</span>
          </button>
        ) : null}
      </div>

      {paginatedEvents.length > 0 ? (
        <>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          {totalPages > 1 ? (
            <nav
              aria-label="Navigasi halaman jadwal event"
              className="mt-10 flex flex-wrap items-center justify-between gap-3"
            >
              <p className="tabular-nums text-xs text-slate-body">
                Halaman {safePage} dari {totalPages} ({filteredEvents.length}{" "}
                event)
              </p>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => handlePageChange(Math.max(1, safePage - 1))}
                  className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-4 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => handlePageChange(pageNum)}
                      aria-current={pageNum === safePage ? "page" : undefined}
                      className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors ${
                        pageNum === safePage
                          ? "bg-cerulean-deep text-pure-white"
                          : "border border-[#dce1e7] bg-pure-white text-charcoal-ink hover:border-cerulean-sky hover:text-cerulean-deep"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    handlePageChange(Math.min(totalPages, safePage + 1))
                  }
                  className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-4 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </nav>
          ) : null}
        </>
      ) : (
        <div className="mt-6 rounded-lg border border-[#e6e3db] bg-pure-white px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-charcoal-ink">
            Tidak ada event yang cocok dengan filter ini
          </h2>
          <p className="mx-auto mt-2 max-w-[46ch] text-sm text-slate-body">
            Coba ubah kata kunci pencarian atau pilih kombinasi format, biaya, dan kategori lain untuk melihat seluruh jadwal RuangAI.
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
