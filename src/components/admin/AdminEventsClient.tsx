"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Plus,
  Search,
} from "lucide-react";
import { updateEventStatusAction } from "@/app/actions/admin";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import { getEventBannerUrl } from "@/lib/event-utils";
import {
  formatCurrencyIdr,
  formatEventDate,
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
  netRevenue: number;
}

type SortKey = "title" | "start_at" | "format" | "status" | "ticketsSold" | "netRevenue";
type SortDir = "asc" | "desc";

const CATEGORY_OPTIONS: Array<SelectOption<"all" | EventCategory>> = [
  { value: "all", label: "Semua kategori" },
  { value: "webinar", label: "Webinar" },
  { value: "bootcamp", label: "Bootcamp" },
  { value: "ai_update", label: "AI Update" },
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

const STATUS_BADGE: Record<EventStatus, { label: string; cls: string }> = {
  published: {
    label: "Published",
    cls: "bg-status-success-bg text-status-success border-status-success/20",
  },
  draft: {
    label: "Draft",
    cls: "bg-status-warning-bg text-status-warning border-status-warning/25",
  },
  completed: {
    label: "Selesai",
    cls: "bg-[#e7f4fa] text-cerulean-deep border-cerulean-sky/40",
  },
  archived: {
    label: "Diarsipkan",
    cls: "bg-[#f3f4f6] text-slate-body border-[#d9dce2]",
  },
};

const ROW_STATUS_CHOICES: Array<{ value: EventStatus; label: string }> = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "completed", label: "Selesai" },
  { value: "archived", label: "Diarsipkan" },
];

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
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, EventStatus>
  >({});
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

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

      const label = STATUS_BADGE[nextStatus].label;
      setStatusMessage(
        nextStatus === "completed" && (res.issuedCount ?? 0) > 0
          ? `Status "${event.title}" diubah ke ${label} dan ${res.issuedCount} sertifikat diterbitkan.`
          : `Status "${event.title}" berhasil diubah ke ${label}.`,
      );
      router.refresh();
    });
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "title" || key === "format" || key === "status" ? "asc" : "desc");
    }
  }

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter(({ event }) => {
      const effectiveStatus = statusOverrides[event.id] ?? event.status;
      if (category !== "all" && event.category !== category) return false;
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
    return [...list].sort((a, b) => {
      switch (sortKey) {
        case "title":
          return a.event.title.localeCompare(b.event.title, "id") * factor;
        case "start_at":
          return (
            (new Date(a.event.start_at).getTime() -
              new Date(b.event.start_at).getTime()) *
            factor
          );
        case "format":
          return a.event.format.localeCompare(b.event.format, "id") * factor;
        case "status": {
          const sa = statusOverrides[a.event.id] ?? a.event.status;
          const sb = statusOverrides[b.event.id] ?? b.event.status;
          return sa.localeCompare(sb, "id") * factor;
        }
        case "ticketsSold":
          return (a.ticketsSold - b.ticketsSold) * factor;
        case "netRevenue":
          return (a.netRevenue - b.netRevenue) * factor;
        default:
          return 0;
      }
    });
  }, [items, query, category, format, status, sortKey, sortDir, statusOverrides]);

  const missingIds = useMemo(
    () => new Set(missingAssetAlerts.map((a) => a.eventId)),
    [missingAssetAlerts],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Kelola event
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Buat, ubah, publikasikan, unggah materi PDF, tempel link rekaman, dan terbitkan sertifikat event. Event yang sudah lewat waktunya otomatis berubah menjadi Selesai.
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

      {/* Auto-completed events missing assets notification */}
      {missingAssetAlerts.length > 0 ? (
        <section
          aria-label="Pengingat kelengkapan event selesai"
          className="rounded-lg border border-vibrant-tangerine/35 bg-[#fff8f4] p-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-tangerine-deep"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div>
                <p className="text-sm font-bold text-charcoal-ink">
                  {missingAssetAlerts.length} event sudah selesai — silakan isi rekaman sesi dan materi lain yang belum masuk
                </p>
                <p className="mt-0.5 text-xs text-slate-body">
                  Status event yang tanggal dan waktunya sudah lewat otomatis berubah menjadi Selesai. Lengkapi rekaman, prompt, atau materi PDF supaya peserta bisa langsung mengaksesnya.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {missingAssetAlerts.map((item) => (
                  <Link
                    key={item.eventId}
                    href={`/admin/events/${item.eventId}`}
                    className="inline-flex items-center gap-2 rounded-full border border-vibrant-tangerine/35 bg-pure-white px-3.5 py-1.5 text-xs font-semibold text-charcoal-ink transition-colors hover:border-tangerine-deep hover:text-tangerine-deep"
                  >
                    <span className="max-w-[220px] truncate">{item.title}</span>
                    <span className="rounded-full bg-[#fff1ea] px-2 py-0.5 text-[11px] font-medium text-tangerine-deep">
                      Belum ada: {item.missing.join(", ")}
                    </span>
                  </Link>
                ))}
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
      <div className="grid gap-3 rounded-lg border border-[#e6e3db] bg-pure-white p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-4">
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul event, slug, atau kota..."
            className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-10 pr-4 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
          />
        </div>

        <div className="sm:col-span-3">
          <CustomSelect
            id="admin-event-category"
            value={category}
            options={CATEGORY_OPTIONS}
            onChange={setCategory}
          />
        </div>

        <div className="sm:col-span-2">
          <CustomSelect
            id="admin-event-format"
            value={format}
            options={FORMAT_OPTIONS}
            onChange={setFormat}
          />
        </div>

        <div className="sm:col-span-3">
          <CustomSelect
            id="admin-event-status"
            value={status}
            options={STATUS_OPTIONS}
            onChange={setStatus}
          />
        </div>
      </div>

      <p className="tabular-nums text-sm text-slate-body">
        Menampilkan {filteredAndSorted.length} dari {items.length} event. Klik judul kolom tabel untuk mengurutkan.
      </p>

      {/* Events Table */}
      <div className="overflow-x-auto rounded-lg border border-[#e6e3db] bg-pure-white">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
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
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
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
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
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
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Format</span>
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
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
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
                  className="inline-flex items-center justify-end gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Terjual / Kuota</span>
                  <SortIcon active={sortKey === "ticketsSold"} dir={sortDir} />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "netRevenue"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5 text-right"
              >
                <button
                  type="button"
                  onClick={() => handleSort("netRevenue")}
                  className="inline-flex items-center justify-end gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Revenue bersih</span>
                  <SortIcon active={sortKey === "netRevenue"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-whisper-border">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-10 text-center text-sm text-slate-body"
                >
                  Belum ada event yang cocok dengan filter kamu.
                </td>
              </tr>
            ) : (
              filteredAndSorted.map(
                ({ event, ticketsSold, totalQuota, netRevenue }) => {
                  const effectiveStatus = getEffectiveStatus(event);
                  const badge = STATUS_BADGE[effectiveStatus];
                  const isOnline = event.format === "online";
                  const needsAssets =
                    effectiveStatus === "completed" && missingIds.has(event.id);
                  const isBusy = busyEventId === event.id;
                  return (
                    <tr key={event.id} className="hover:bg-[#fcfbf9]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <Link
                            href={`/admin/events/${event.id}`}
                            tabIndex={-1}
                            aria-hidden="true"
                            className="relative h-10 w-[72px] shrink-0 overflow-hidden rounded-md border border-[#e3e0d8] bg-soft-mist/40"
                          >
                            <Image
                              src={getEventBannerUrl(event)}
                              alt={event.title}
                              fill
                              sizes="72px"
                              className="object-cover"
                            />
                          </Link>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/events/${event.id}`}
                              className="block font-semibold text-charcoal-ink hover:text-cerulean-deep"
                            >
                              {event.title}
                            </Link>
                            <span className="mt-0.5 block text-xs text-slate-body">
                              {getCategoryLabel(event.category)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-body whitespace-nowrap">
                        {formatEventDate(event.start_at)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-ink">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${
                              isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                            }`}
                          />
                          {isOnline
                            ? "Online"
                            : `Offline (${event.venue_city ?? "-"})`}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <div className="relative inline-flex items-center">
                            <select
                              aria-label={`Ubah status ${event.title}`}
                              disabled={isBusy}
                              value={effectiveStatus}
                              onChange={(e) =>
                                handleQuickStatusChange(
                                  event,
                                  e.target.value as EventStatus,
                                )
                              }
                              className={`h-8 cursor-pointer appearance-none rounded-full border pl-3 pr-7 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-cerulean-sky/40 disabled:cursor-wait disabled:opacity-60 ${badge.cls}`}
                            >
                              {ROW_STATUS_CHOICES.map((opt) => (
                                <option
                                  key={opt.value}
                                  value={opt.value}
                                  className="bg-pure-white font-medium text-charcoal-ink"
                                >
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 opacity-75"
                              aria-hidden="true"
                            />
                          </div>
                          {needsAssets ? (
                            <span className="text-[11px] font-medium text-tangerine-deep">
                              Perlu lengkapi materi/rekaman
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right tabular-nums text-charcoal-ink">
                        {ticketsSold} / {totalQuota}
                      </td>
                      <td className="px-5 py-4 text-right tabular-nums font-semibold text-charcoal-ink">
                        {formatCurrencyIdr(netRevenue)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-3">
                          <Link
                            href={`/admin/events/${event.id}`}
                            className="text-sm font-semibold text-cerulean-deep hover:text-charcoal-ink"
                          >
                            Kelola
                          </Link>
                          {effectiveStatus === "published" ? (
                            <Link
                              href={`/events/${event.slug}`}
                              target="_blank"
                              aria-label={`Lihat halaman publik ${event.title}`}
                              className="text-slate-body hover:text-charcoal-ink"
                            >
                              <ExternalLink
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </Link>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                },
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
