"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Plus, Search } from "lucide-react";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import { getEventBannerUrl } from "@/lib/event-utils";
import {
  formatCurrencyIdr,
  formatEventDate,
  getCategoryLabel,
} from "@/lib/format";
import type { AdminEventExtended } from "@/lib/admin";
import type { EventFormat, EventStatus } from "@/types/database";

interface EventWithStats {
  event: AdminEventExtended;
  ticketsSold: number;
  totalQuota: number;
  netRevenue: number;
}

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
    cls: "bg-status-success-bg text-status-success",
  },
  draft: {
    label: "Draft",
    cls: "bg-status-warning-bg text-status-warning",
  },
  completed: {
    label: "Selesai",
    cls: "bg-[#e7f4fa] text-cerulean-deep",
  },
  archived: {
    label: "Diarsipkan",
    cls: "bg-[#f3f4f6] text-slate-body",
  },
};

export function AdminEventsClient({ items }: { items: EventWithStats[] }) {
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState<"all" | EventFormat>("all");
  const [status, setStatus] = useState<"all" | EventStatus>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(({ event }) => {
      if (format !== "all" && event.format !== format) return false;
      if (status !== "all" && event.status !== status) return false;
      if (q) {
        const hay = `${event.title} ${event.slug} ${event.venue_city ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, query, format, status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Kelola event
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Buat, ubah, publikasikan, unggah materi PDF, tempel link rekaman, dan terbitkan sertifikat event.
          </p>
        </div>

        <Link
          href="/admin/events/new"
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-sm bg-vibrant-tangerine px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
        >
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Buat event baru</span>
        </Link>
      </div>

      {/* Filter Toolbar */}
      <div className="grid gap-4 rounded-lg border border-[#e6e3db] bg-pure-white p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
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

      {/* Events Table */}
      <div className="overflow-x-auto rounded-lg border border-[#e6e3db] bg-pure-white">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
              <th scope="col" className="px-5 py-3.5">
                Event & jadwal
              </th>
              <th scope="col" className="px-5 py-3.5">
                Format
              </th>
              <th scope="col" className="px-5 py-3.5">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Terjual / Kuota
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Revenue bersih
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-whisper-border">
            {filtered.map(({ event, ticketsSold, totalQuota, netRevenue }) => {
              const badge = STATUS_BADGE[event.status];
              const isOnline = event.format === "online";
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
                          {getCategoryLabel(event.category)} ·{" "}
                          {formatEventDate(event.start_at)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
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
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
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
                      {event.status === "published" ? (
                        <Link
                          href={`/events/${event.slug}`}
                          target="_blank"
                          aria-label={`Lihat halaman publik ${event.title}`}
                          className="text-slate-body hover:text-charcoal-ink"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
