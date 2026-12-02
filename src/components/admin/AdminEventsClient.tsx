"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  PlayCircle,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  deleteEventAction,
  updateEventStatusAction,
} from "@/app/actions/admin";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import {
  CustomStatusSelect,
  type PillSelectOption,
} from "@/components/ui/CustomControls";
import { getEventBannerUrl } from "@/lib/event-utils";
import {
  formatEventDate,
  formatEventTime,
  getCategoryLabel,
} from "@/lib/format";
import type {
  AdminEventExtended,
  CompletedEventMissingAssets,
} from "@/lib/admin";
import type { EventCategory, EventFormat, EventStatus } from "@/types/database";

interface EventWithStats {
  event: AdminEventExtended;
  ticketsSold: number;
  totalQuota: number;
}

type SortKey = "title" | "start_at" | "format" | "status" | "ticketsSold";
type SortDir = "asc" | "desc";

const EVENTS_PER_PAGE = 20;

const CATEGORY_OPTIONS: Array<SelectOption<"all" | EventCategory>> = [
  { value: "all", label: "Semua kategori" },
  { value: "webinar", label: "Webinar" },
  { value: "workshop", label: "Workshop" },
];

const FORMAT_OPTIONS: Array<SelectOption<"all" | EventFormat>> = [
  { value: "all", label: "Semua format" },
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
];

const STATUS_OPTIONS: Array<SelectOption<"all" | EventStatus>> = [
  { value: "all", label: "Semua status" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "completed", label: "Selesai" },
  { value: "archived", label: "Diarsipkan" },
];

const STATUS_LABELS: Record<EventStatus, string> = {
  published: "Published",
  draft: "Draft",
  completed: "Selesai",
  archived: "Diarsipkan",
};

const ROW_STATUS_OPTIONS: Array<PillSelectOption<EventStatus>> = [
  {
    value: "published",
    label: "Published",
    dotClassName: "bg-status-success",
    triggerClassName:
      "bg-status-success-bg text-status-success border-status-success/25 hover:border-status-success/45",
  },
  {
    value: "draft",
    label: "Draft",
    dotClassName: "bg-status-warning",
    triggerClassName:
      "bg-status-warning-bg text-status-warning border-status-warning/30 hover:border-status-warning/50",
  },
  {
    value: "completed",
    label: "Selesai",
    dotClassName: "bg-cerulean-deep",
    triggerClassName:
      "bg-[#e7f4fa] text-cerulean-deep border-cerulean-sky/45 hover:border-cerulean-deep/50",
  },
  {
    value: "archived",
    label: "Diarsipkan",
    dotClassName: "bg-slate-body",
    triggerClassName:
      "bg-[#f3f4f6] text-slate-body border-[#d9dce2] hover:border-[#b7bcc6]",
  },
];

function formatTimeRange(startIso: string, endIso: string): string {
  const start = formatEventTime(startIso).replace(/\s*WIB$/i, "");
  const end = formatEventTime(endIso);
  return `${start} - ${end}`;
}

function getEventPlaceLabel(event: AdminEventExtended): {
  primary: string;
  secondary?: string;
} {
  if (event.format === "online") {
    return {
      primary: event.meeting_platform?.trim() || "Zoom Meeting",
      secondary: "Online",
    };
  }
  const venue = event.venue_name?.trim();
  const city = event.venue_city?.trim();
  if (venue && city && !venue.toLowerCase().includes(city.toLowerCase())) {
    return { primary: venue, secondary: city };
  }
  return {
    primary: venue || city || "Tatap muka",
    secondary: venue && city ? undefined : "Offline",
  };
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) {
    return (
      <ArrowUpDown
        className="h-3.5 w-3.5 text-slate-body/60"
        aria-hidden="true"
      />
    );
  }
  return dir === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
  );
}

export function AdminEventsClient({
  items,
  missingAssetAlerts = [],
}: {
  items: EventWithStats[];
  missingAssetAlerts?: CompletedEventMissingAssets[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | EventCategory>("all");
  const [format, setFormat] = useState<"all" | EventFormat>("all");
  const [status, setStatus] = useState<"all" | EventStatus>("all");
  const [sortKey, setSortKey] = useState<SortKey>("start_at");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, EventStatus>
  >({});
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [confirmDeleteEvent, setConfirmDeleteEvent] =
    useState<AdminEventExtended | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    if (confirmDeleteEvent && !dialog.open) {
      dialog.showModal();
    } else if (!confirmDeleteEvent && dialog.open) {
      dialog.close();
    }
  }, [confirmDeleteEvent]);

  function getEffectiveStatus(event: AdminEventExtended): EventStatus {
    return statusOverrides[event.id] ?? event.status;
  }

  function handleQuickStatusChange(
    event: AdminEventExtended,
    nextStatus: EventStatus,
  ) {
    const prevStatus = getEffectiveStatus(event);
    if (nextStatus === prevStatus) return;

    setStatusError(null);
    setStatusMessage(null);
    setStatusOverrides((prev) => ({ ...prev, [event.id]: nextStatus }));
    setBusyEventId(event.id);

    startTransition(async () => {
      const res = await updateEventStatusAction(event.id, nextStatus);
      setBusyEventId(null);

      if (res.error) {
        setStatusOverrides((prev) => ({ ...prev, [event.id]: prevStatus }));
        setStatusError(res.error);
        return;
      }

      const label = STATUS_LABELS[nextStatus];
      setStatusMessage(
        nextStatus === "completed" && (res.issuedCount ?? 0) > 0
          ? `Status "${event.title}" diubah ke ${label} dan ${res.issuedCount} sertifikat diterbitkan.`
          : `Status "${event.title}" berhasil diubah ke ${label}.`,
      );
      router.refresh();
    });
  }

  function handleConfirmDelete() {
    if (!confirmDeleteEvent || isDeleting) return;
    const target = confirmDeleteEvent;
    setIsDeleting(true);
    setStatusError(null);
    setStatusMessage(null);

    startTransition(async () => {
      const res = await deleteEventAction(target.id);
      setIsDeleting(false);

      if (res.error) {
        setStatusError(res.error);
        setConfirmDeleteEvent(null);
        return;
      }

      setDeletedIds((prev) => [...prev, target.id]);
      setConfirmDeleteEvent(null);
      setStatusMessage(`Event "${target.title}" berhasil dihapus.`);
      router.refresh();
    });
  }

  function handleSort(key: SortKey) {
    setCurrentPage(1);
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(
        key === "title" || key === "format" || key === "status"
          ? "asc"
          : "desc",
      );
    }
  }

  const deletedSet = useMemo(() => new Set(deletedIds), [deletedIds]);

  const visibleItems = useMemo(
    () => items.filter(({ event }) => !deletedSet.has(event.id)),
    [items, deletedSet],
  );

  const visibleMissingAlerts = useMemo(
    () => missingAssetAlerts.filter((a) => !deletedSet.has(a.eventId)),
    [missingAssetAlerts, deletedSet],
  );

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = visibleItems.filter(({ event }) => {
      const effectiveStatus = statusOverrides[event.id] ?? event.status;
      if (category === "webinar" && event.category !== "webinar" && event.category !== "ai_update") return false;
      if (category === "workshop" && event.category !== "workshop" && event.category !== "bootcamp") return false;
      if (format !== "all" && event.format !== format) return false;
      if (status !== "all" && effectiveStatus !== status) return false;
      if (q) {
        const hay =
          `${event.title} ${event.slug} ${event.venue_city ?? ""} ${getCategoryLabel(event.category)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const factor = sortDir === "asc" ? 1 : -1;
    const nowMs = Date.now();
    return [...list].sort((a, b) => {
      switch (sortKey) {
        case "title":
          return a.event.title.localeCompare(b.event.title, "id") * factor;
        case "start_at": {
          const aTime = new Date(a.event.start_at).getTime();
          const bTime = new Date(b.event.start_at).getTime();
          if (sortDir === "asc") {
            const sa = statusOverrides[a.event.id] ?? a.event.status;
            const sb = statusOverrides[b.event.id] ?? b.event.status;
            const aUpcoming = aTime >= nowMs && sa !== "completed" && sa !== "archived";
            const bUpcoming = bTime >= nowMs && sb !== "completed" && sb !== "archived";
            if (aUpcoming && !bUpcoming) return -1;
            if (!aUpcoming && bUpcoming) return 1;
            if (aUpcoming && bUpcoming) return aTime - bTime;
            return bTime - aTime;
          }
          return (aTime - bTime) * factor;
        }
        case "format":
          return (
            getEventPlaceLabel(a.event).primary.localeCompare(
              getEventPlaceLabel(b.event).primary,
              "id",
            ) * factor
          );
        case "status": {
          const sa = statusOverrides[a.event.id] ?? a.event.status;
          const sb = statusOverrides[b.event.id] ?? b.event.status;
          return sa.localeCompare(sb, "id") * factor;
        }
        case "ticketsSold":
          return (a.ticketsSold - b.ticketsSold) * factor;
        default:
          return 0;
      }
    });
  }, [
    visibleItems,
    query,
    category,
    format,
    status,
    sortKey,
    sortDir,
    statusOverrides,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / EVENTS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * EVENTS_PER_PAGE;
    return filteredAndSorted.slice(start, start + EVENTS_PER_PAGE);
  }, [filteredAndSorted, safePage]);

  const missingMap = useMemo(
    () => new Map(visibleMissingAlerts.map((a) => [a.eventId, a])),
    [visibleMissingAlerts],
  );
  const missingIds = useMemo(
    () => new Set(visibleMissingAlerts.map((a) => a.eventId)),
    [visibleMissingAlerts],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Kelola event
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Klik nama event untuk mengedit jadwal, paket, materi PDF, prompt, atau rekaman. Event yang sudah lewat waktunya otomatis berubah menjadi Selesai.
          </p>
        </div>

        <Link
          href="/admin/events/new"
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
        >
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Buat event baru</span>
        </Link>
      </div>

      {/* Auto-completed events missing assets notification — Highlighted for recordings */}
      {visibleMissingAlerts.length > 0 ? (
        <section
          aria-label="Pengingat kelengkapan event selesai"
          className="rounded-xl border-2 border-vibrant-tangerine/50 bg-[#fff7ed] p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-vibrant-tangerine"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div>
                <p className="text-sm font-bold text-charcoal-ink">
                  {visibleMissingAlerts.length} event sudah selesai dan perlu dilengkapi (terutama rekaman video)
                </p>
                <p className="mt-0.5 text-xs text-slate-body">
                  Klik tombol di bawah untuk langsung masuk ke halaman khusus pengisian rekaman video atau kelengkapan materi.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {visibleMissingAlerts.map((item) => {
                  const lacksRec = item.missing.includes("rekaman");
                  return (
                    <Link
                      key={item.eventId}
                      href={
                        lacksRec
                          ? `/admin/events/${item.eventId}/recordings`
                          : `/admin/events/${item.eventId}`
                      }
                      className="inline-flex items-center gap-2 rounded-full border border-vibrant-tangerine/45 bg-pure-white px-3.5 py-1.5 text-xs font-semibold text-charcoal-ink shadow-2xs transition-colors hover:border-vibrant-tangerine hover:text-tangerine-deep"
                    >
                      <span className="max-w-[220px] truncate">{item.title}</span>
                      <span className="rounded-full bg-soft-apricot px-2.5 py-0.5 text-[11px] font-bold text-tangerine-deep">
                        {lacksRec
                          ? "Isi rekaman sekarang →"
                          : `Belum ada: ${item.missing.join(", ")}`}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {statusError ? (
        <p
          role="alert"
          className="rounded-lg bg-status-danger-bg px-4 py-3 text-sm font-medium text-status-danger"
        >
          {statusError}
        </p>
      ) : null}

      {statusMessage ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-status-success-bg px-4 py-3 text-sm font-medium text-status-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </p>
      ) : null}

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-[#e6e3db] bg-pure-white p-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative min-w-0 sm:col-span-2 lg:col-span-4">
          <label htmlFor="admin-event-search" className="sr-only">
            Cari event
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-body"
            aria-hidden="true"
          />
          <input
            id="admin-event-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari judul event, slug, atau kota..."
            className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-10 pr-4 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
          />
        </div>

        <div className="min-w-0 lg:col-span-3">
          <CustomSelect
            id="admin-event-category"
            value={category}
            options={CATEGORY_OPTIONS}
            onChange={(val) => {
              setCategory(val);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="min-w-0 lg:col-span-2">
          <CustomSelect
            id="admin-event-format"
            value={format}
            options={FORMAT_OPTIONS}
            onChange={(val) => {
              setFormat(val);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="min-w-0 sm:col-span-2 lg:col-span-3">
          <CustomSelect
            id="admin-event-status"
            value={status}
            options={STATUS_OPTIONS}
            onChange={(val) => {
              setStatus(val);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      {/* Mobile & Tablet Card List (< lg) */}
      <div className="space-y-3.5 lg:hidden">
        {paginatedItems.length === 0 ? (
          <div className="rounded-xl border border-[#e6e3db] bg-pure-white px-5 py-10 text-center text-sm text-slate-body">
            Belum ada event yang cocok dengan filter kamu.
          </div>
        ) : (
          paginatedItems.map(({ event, ticketsSold, totalQuota }) => {
            const effectiveStatus = getEffectiveStatus(event);
            const isOnline = event.format === "online";
            const place = getEventPlaceLabel(event);
            const missingInfo = missingMap.get(event.id);
            const needsAssets =
              effectiveStatus === "completed" && missingIds.has(event.id);
            const needsRecording =
              effectiveStatus === "completed" &&
              Boolean(missingInfo?.missing.includes("rekaman"));
            const isBusy = busyEventId === event.id;

            return (
              <article
                key={event.id}
                className={`rounded-xl border p-4 shadow-[var(--shadow-card)] ${
                  needsRecording
                    ? "border-vibrant-tangerine/40 bg-[#fff8ee]"
                    : "border-[#e6e3db] bg-pure-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Link
                    href={`/admin/events/${event.id}`}
                    className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-[#e3e0d8] bg-soft-mist/40"
                  >
                    <Image
                      src={getEventBannerUrl(event)}
                      alt={event.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/events/${event.id}`}
                      className="block text-sm font-bold leading-snug text-cerulean-deep hover:text-charcoal-ink"
                    >
                      {event.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-body">
                      {getCategoryLabel(event.category)} ·{" "}
                      <span className="tabular-nums">
                        {ticketsSold}/{totalQuota} peserta
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 border-y border-whisper-border py-2.5 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-medium text-charcoal-ink">
                      {formatEventDate(event.start_at)}
                    </span>
                    <span className="block tabular-nums text-slate-body">
                      {formatTimeRange(event.start_at, event.end_at)}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                      }`}
                    />
                    <div className="min-w-0">
                      <span className="block font-medium text-charcoal-ink">
                        {place.primary}
                      </span>
                      {place.secondary ? (
                        <span className="block text-slate-body">
                          {place.secondary}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <CustomStatusSelect
                      ariaLabel={`Ubah status ${event.title}`}
                      disabled={isBusy}
                      value={effectiveStatus}
                      options={ROW_STATUS_OPTIONS}
                      onChange={(nextStatus) =>
                        handleQuickStatusChange(event, nextStatus)
                      }
                    />
                    {needsRecording ? (
                      <Link
                        href={`/admin/events/${event.id}/recordings`}
                        className="inline-flex min-h-8 items-center gap-1 rounded-full border border-vibrant-tangerine/40 bg-soft-apricot px-2.5 py-1 text-xs font-bold text-tangerine-deep"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Belum isi rekaman!</span>
                      </Link>
                    ) : needsAssets && missingInfo ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-status-warning-bg px-2.5 py-1 text-xs font-semibold text-status-warning">
                        Belum ada: {missingInfo.missing.join(", ")}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {effectiveStatus === "completed" ? (
                    <Link
                      href={`/admin/events/${event.id}/recordings`}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors ${
                        needsRecording
                          ? "bg-vibrant-tangerine text-pure-white shadow-xs hover:bg-tangerine-deep"
                          : "border border-[#e3e0d8] bg-pure-white text-cerulean-deep hover:border-cerulean-sky"
                      }`}
                    >
                      <PlayCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{needsRecording ? "Isi Rekaman" : "Rekaman"}</span>
                    </Link>
                  ) : null}
                  <Link
                    href={`/admin/events/${event.id}/participants`}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#e3e0d8] bg-pure-white px-3.5 text-xs font-semibold text-charcoal-ink hover:border-cerulean-sky hover:text-cerulean-deep"
                  >
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Peserta</span>
                  </Link>
                  {effectiveStatus === "published" ? (
                    <Link
                      href={`/events/${event.slug}`}
                      target="_blank"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#e3e0d8] bg-pure-white px-3.5 text-xs font-semibold text-charcoal-ink hover:border-cerulean-sky hover:text-cerulean-deep"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Publik</span>
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteEvent(event)}
                    aria-label={`Hapus event ${event.title}`}
                    className="ml-auto inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e3e0d8] bg-pure-white text-slate-body hover:border-status-danger/45 hover:bg-status-danger-bg hover:text-status-danger"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Desktop Events Table (>= lg) */}
      <div className="hidden overflow-x-auto rounded-lg border border-[#e6e3db] bg-pure-white lg:block">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
              <th
                scope="col"
                aria-sort={
                  sortKey === "title"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSort("title")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Event</span>
                  <SortIcon active={sortKey === "title"} dir={sortDir} />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "start_at"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSort("start_at")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Jadwal</span>
                  <SortIcon active={sortKey === "start_at"} dir={sortDir} />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "format"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSort("format")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Tempat</span>
                  <SortIcon active={sortKey === "format"} dir={sortDir} />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "status"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSort("status")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Status</span>
                  <SortIcon active={sortKey === "status"} dir={sortDir} />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "ticketsSold"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5 text-right"
              >
                <button
                  type="button"
                  onClick={() => handleSort("ticketsSold")}
                  className="inline-flex cursor-pointer items-center justify-end gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Terjual / Kuota</span>
                  <SortIcon active={sortKey === "ticketsSold"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-whisper-border">
            {paginatedItems.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-sm text-slate-body"
                >
                  Belum ada event yang cocok dengan filter kamu.
                </td>
              </tr>
            ) : (
              paginatedItems.map(({ event, ticketsSold, totalQuota }) => {
                const effectiveStatus = getEffectiveStatus(event);
                const isOnline = event.format === "online";
                const place = getEventPlaceLabel(event);
                const missingInfo = missingMap.get(event.id);
                const needsAssets =
                  effectiveStatus === "completed" && missingIds.has(event.id);
                const needsRecording =
                  effectiveStatus === "completed" &&
                  Boolean(missingInfo?.missing.includes("rekaman"));
                const isBusy = busyEventId === event.id;
                return (
                  <tr
                    key={event.id}
                    className={
                      needsRecording
                        ? "bg-[#fff8ee] hover:bg-[#fff3e2]"
                        : "hover:bg-[#fcfbf9]"
                    }
                  >
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/events/${event.id}`}
                        className="group flex items-center gap-3.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-cerulean-sky/50"
                      >
                        <div className="relative h-10 w-[72px] shrink-0 overflow-hidden rounded-md border border-[#e3e0d8] bg-soft-mist/40 transition-colors group-hover:border-cerulean-sky">
                          <Image
                            src={getEventBannerUrl(event)}
                            alt={event.title}
                            fill
                            sizes="72px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="block font-semibold text-cerulean-deep underline decoration-cerulean-sky/50 underline-offset-2 transition-colors group-hover:text-charcoal-ink group-hover:decoration-charcoal-ink">
                            {event.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-slate-body">
                            {getCategoryLabel(event.category)}
                          </span>
                        </div>
                      </Link>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="block text-xs font-medium text-charcoal-ink">
                        {formatEventDate(event.start_at)}
                      </span>
                      <span className="mt-0.5 block tabular-nums text-xs text-slate-body">
                        {formatTimeRange(event.start_at, event.end_at)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                          }`}
                        />
                        <div className="min-w-0">
                          <span className="block max-w-[190px] truncate text-xs font-medium text-charcoal-ink" title={place.primary}>
                            {place.primary}
                          </span>
                          {place.secondary ? (
                            <span className="mt-0.5 block text-xs text-slate-body">
                              {place.secondary}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col items-start gap-1.5">
                        <CustomStatusSelect
                          ariaLabel={`Ubah status ${event.title}`}
                          disabled={isBusy}
                          value={effectiveStatus}
                          options={ROW_STATUS_OPTIONS}
                          onChange={(nextStatus) =>
                            handleQuickStatusChange(event, nextStatus)
                          }
                        />
                        {needsRecording ? (
                          <Link
                            href={`/admin/events/${event.id}/recordings`}
                            className="inline-flex items-center gap-1 rounded-full border border-vibrant-tangerine/40 bg-soft-apricot px-2.5 py-0.5 text-[11px] font-bold text-tangerine-deep transition-colors hover:bg-vibrant-tangerine hover:text-pure-white"
                          >
                            <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>Belum isi rekaman!</span>
                          </Link>
                        ) : needsAssets && missingInfo ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-status-warning-bg px-2.5 py-0.5 text-[11px] font-semibold text-status-warning">
                            Belum ada: {missingInfo.missing.join(", ")}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums">
                      <Link
                        href={`/admin/events/${event.id}/participants`}
                        title="Lihat daftar peserta event ini"
                        className="inline-flex items-center gap-1 font-medium text-cerulean-deep hover:underline"
                      >
                        <span>
                          {ticketsSold} / {totalQuota}
                        </span>
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {effectiveStatus === "completed" ? (
                          <Link
                            href={`/admin/events/${event.id}/recordings`}
                            title={
                              needsRecording
                                ? "Isi rekaman video event selesai"
                                : "Kelola rekaman video"
                            }
                            className={`inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-bold transition-colors ${
                              needsRecording
                                ? "bg-vibrant-tangerine text-pure-white shadow-xs hover:bg-tangerine-deep"
                                : "border border-[#e3e0d8] bg-pure-white text-cerulean-deep hover:border-cerulean-sky"
                            }`}
                          >
                            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{needsRecording ? "Isi Rekaman" : "Rekaman"}</span>
                          </Link>
                        ) : null}
                        <Link
                          href={`/admin/events/${event.id}/participants`}
                          title="Lihat peserta"
                          aria-label={`Lihat peserta ${event.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e3e0d8] bg-pure-white text-slate-body transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                        >
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        {effectiveStatus === "published" ? (
                          <Link
                            href={`/events/${event.slug}`}
                            target="_blank"
                            title="Lihat halaman publik"
                            aria-label={`Lihat halaman publik ${event.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e3e0d8] bg-pure-white text-slate-body transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                          >
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEvent(event)}
                          title="Hapus event"
                          aria-label={`Hapus event ${event.title}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#e3e0d8] bg-pure-white text-slate-body transition-colors hover:border-status-danger/45 hover:bg-status-danger-bg hover:text-status-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 ? (
        <nav
          aria-label="Navigasi halaman event"
          className="flex flex-wrap items-center justify-between gap-3 pt-1"
        >
          <p className="tabular-nums text-xs text-slate-body">
            Halaman {safePage} dari {totalPages} ({filteredAndSorted.length}{" "}
            event)
          </p>
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-3.5 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  aria-current={pageNum === safePage ? "page" : undefined}
                  className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors ${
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
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-3.5 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      ) : null}

      {/* Custom Delete Event Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        onCancel={(e) => {
          e.preventDefault();
          if (!isDeleting) setConfirmDeleteEvent(null);
        }}
        className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-2xl border border-[#e6e3db] bg-pure-white p-0 shadow-[0_24px_60px_rgba(34,44,52,0.22)] backdrop:bg-charcoal-ink/45 backdrop:backdrop-blur-[2px]"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-status-danger-bg text-status-danger">
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setConfirmDeleteEvent(null)}
              aria-label="Tutup dialog konfirmasi"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-slate-body transition-colors hover:bg-warm-alabaster hover:text-charcoal-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <h2 className="mt-4 text-lg font-bold tracking-[-0.02em] text-charcoal-ink">
            Hapus event ini?
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-body">
            Event{" "}
            <span className="font-semibold text-charcoal-ink">
              {confirmDeleteEvent?.title}
            </span>{" "}
            akan dihapus dari daftar kelola event dan halaman publik RuangAI.
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setConfirmDeleteEvent(null)}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-status-danger px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-[#9c2420] disabled:opacity-65"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{isDeleting ? "Menghapus..." : "Ya, hapus event"}</span>
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
