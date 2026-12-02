"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
} from "lucide-react";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import {
  formatEventDate,
  formatEventTime,
  formatRupiah,
  formatShortOccupation,
} from "@/lib/format";
import type {
  AdminEventExtended,
  AdminEventParticipantRow,
} from "@/lib/admin";

type SortKey =
  | "name"
  | "tierName"
  | "occupation"
  | "city"
  | "organization"
  | "amountPaid"
  | "registeredAt";
type SortDir = "asc" | "desc";

const ROWS_PER_PAGE = 20;

function formatTimeRange(startIso: string, endIso: string): string {
  const start = formatEventTime(startIso).replace(/\s*WIB$/i, "");
  const end = formatEventTime(endIso);
  return `${start} - ${end}`;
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

export function AdminEventParticipantsClient({
  event,
  participants,
}: {
  event: AdminEventExtended;
  participants: AdminEventParticipantRow[];
}) {
  const [query, setQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("all");
  const [occupationFilter, setOccupationFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("registeredAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  function handleSort(key: SortKey) {
    setCurrentPage(1);
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(
        key === "amountPaid" || key === "registeredAt" ? "desc" : "asc",
      );
    }
  }

  const tierOptions = useMemo<Array<SelectOption<string>>>(() => {
    const set = new Set<string>(
      participants.map((p) => p.tierName).filter(Boolean),
    );
    for (const t of event.tiers ?? []) {
      if (t.name) set.add(t.name);
    }
    return [
      { value: "all", label: "Semua paket" },
      ...Array.from(set).map((val) => ({ value: val, label: val })),
    ];
  }, [participants, event.tiers]);

  const occupationOptions = useMemo<Array<SelectOption<string>>>(() => {
    const unique = Array.from(
      new Set(participants.map((p) => p.occupation).filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b, "id"));
    return [
      { value: "all", label: "Semua profesi" },
      ...unique.map((val) => ({
        value: val,
        label: formatShortOccupation(val),
      })),
    ];
  }, [participants]);

  const cityOptions = useMemo<Array<SelectOption<string>>>(() => {
    const unique = Array.from(
      new Set(participants.map((p) => p.city).filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b, "id"));
    return [
      { value: "all", label: "Semua domisili" },
      ...unique.map((val) => ({ value: val, label: val })),
    ];
  }, [participants]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = participants.filter((p) => {
      if (tierFilter !== "all" && p.tierName !== tierFilter) return false;
      if (occupationFilter !== "all" && p.occupation !== occupationFilter)
        return false;
      if (cityFilter !== "all" && p.city !== cityFilter) return false;
      if (q) {
        const hay =
          `${p.name} ${p.email} ${p.whatsapp} ${p.occupation} ${p.city} ${p.organization} ${p.tierName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const factor = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      switch (sortKey) {
        case "name":
          return a.name.localeCompare(b.name, "id") * factor;
        case "tierName":
          return a.tierName.localeCompare(b.tierName, "id") * factor;
        case "occupation":
          return a.occupation.localeCompare(b.occupation, "id") * factor;
        case "city":
          return a.city.localeCompare(b.city, "id") * factor;
        case "organization":
          return a.organization.localeCompare(b.organization, "id") * factor;
        case "amountPaid":
          return (a.amountPaid - b.amountPaid) * factor;
        case "registeredAt":
          return (
            (new Date(a.registeredAt).getTime() -
              new Date(b.registeredAt).getTime()) *
            factor
          );
        default:
          return 0;
      }
    });
  }, [
    participants,
    query,
    tierFilter,
    occupationFilter,
    cityFilter,
    sortKey,
    sortDir,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / ROWS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * ROWS_PER_PAGE;
    return filteredAndSorted.slice(start, start + ROWS_PER_PAGE);
  }, [filteredAndSorted, safePage]);

  const totalQuota = (event.tiers ?? []).reduce((s, t) => s + t.quota, 0);
  const uniqueCities = useMemo(
    () =>
      new Set(
        filteredAndSorted
          .map((p) => p.city)
          .filter((c) => c && c !== "Belum diisi"),
      ).size,
    [filteredAndSorted],
  );

  const hasActiveFilter =
    query.trim() !== "" ||
    tierFilter !== "all" ||
    occupationFilter !== "all" ||
    cityFilter !== "all";

  function resetFilters() {
    setQuery("");
    setTierFilter("all");
    setOccupationFilter("all");
    setCityFilter("all");
    setCurrentPage(1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cerulean-deep hover:text-charcoal-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Kelola event</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Peserta: {event.title}
          </h1>
          <p className="text-sm text-slate-body">
            {formatEventDate(event.start_at)} ·{" "}
            {formatTimeRange(event.start_at, event.end_at)}
          </p>
        </div>

        <Link
          href={`/admin/events/${event.id}`}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-[#d6d3cb] bg-pure-white px-5 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:border-cerulean-deep hover:text-cerulean-deep"
        >
          <span>Edit event</span>
        </Link>
      </div>

      {/* Mini Stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-body">Peserta tampil</p>
          <p className="mt-1 tabular-nums text-xl font-bold text-charcoal-ink">
            {filteredAndSorted.length}{" "}
            <span className="text-sm font-normal text-slate-body">
              / {totalQuota} kuota
            </span>
          </p>
        </div>
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-body">
            Total peserta terdaftar
          </p>
          <p className="mt-1 tabular-nums text-xl font-bold text-cerulean-deep">
            {participants.length} orang
          </p>
        </div>
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-body">Sebaran kota</p>
          <p className="mt-1 tabular-nums text-xl font-bold text-charcoal-ink">
            {uniqueCities} kota
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-3 rounded-lg border border-[#e6e3db] bg-pure-white p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative min-w-0 sm:col-span-2 lg:col-span-4">
            <label htmlFor="ev-part-search" className="sr-only">
              Cari peserta event
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-body"
              aria-hidden="true"
            />
            <input
              id="ev-part-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari nama, email, WhatsApp, atau instansi..."
              className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-10 pr-4 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
            />
          </div>

          <div className="min-w-0 lg:col-span-3">
            <CustomSelect
              id="ev-part-tier"
              value={tierFilter}
              options={tierOptions}
              onChange={(v) => {
                setTierFilter(v);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="min-w-0 lg:col-span-3">
            <CustomSelect
              id="ev-part-occupation"
              value={occupationFilter}
              options={occupationOptions}
              onChange={(v) => {
                setOccupationFilter(v);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="min-w-0 sm:col-span-2 lg:col-span-2">
            <CustomSelect
              id="ev-part-city"
              value={cityFilter}
              options={cityOptions}
              onChange={(v) => {
                setCityFilter(v);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        {hasActiveFilter ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-9 cursor-pointer text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
            >
              Reset filter
            </button>
          </div>
        ) : null}
      </div>

      {/* Mobile & Tablet Card List (< lg) */}
      <div className="space-y-3 lg:hidden">
        {paginatedRows.length === 0 ? (
          <div className="rounded-xl border border-[#e6e3db] bg-pure-white px-5 py-10 text-center text-sm text-slate-body">
            {participants.length === 0
              ? "Belum ada peserta yang mendaftar pada event ini."
              : "Tidak ada peserta yang cocok dengan filter saat ini."}
          </div>
        ) : (
          paginatedRows.map((row) => (
            <article
              key={row.registrationId}
              className="rounded-xl border border-[#e6e3db] bg-pure-white p-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/admin/registrations/${row.participantKey}`}
                    className="block text-sm font-bold text-charcoal-ink hover:text-cerulean-deep"
                  >
                    {row.name}
                  </Link>
                  <p className="truncate text-xs text-slate-body">{row.email}</p>
                </div>
                <span className="shrink-0 tabular-nums text-sm font-bold text-charcoal-ink">
                  {formatRupiah(row.amountPaid)}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-y border-whisper-border py-2.5 text-xs">
                <div>
                  <dt className="text-slate-body">Paket</dt>
                  <dd className="mt-0.5 font-medium text-charcoal-ink">
                    {row.tierName}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-body">WhatsApp</dt>
                  <dd className="mt-0.5 tabular-nums font-medium text-charcoal-ink">
                    {row.whatsapp}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-body">Profesi</dt>
                  <dd className="mt-0.5 truncate font-medium text-cerulean-deep">
                    {formatShortOccupation(row.occupation)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-body">Domisili</dt>
                  <dd className="mt-0.5 font-medium text-charcoal-ink">
                    {row.city}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-body">
                  {formatEventDate(row.registeredAt)}
                </span>
                <Link
                  href={`/admin/registrations/${row.participantKey}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#d6d3cb] bg-pure-white px-4 py-2 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-deep hover:text-cerulean-deep"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lihat detail</span>
                </Link>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Desktop Table (>= lg) */}
      <div className="hidden overflow-x-auto rounded-lg border border-[#e6e3db] bg-pure-white lg:block">
        <table className="w-full min-w-[880px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
              <th scope="col" className="w-12 px-4 py-3.5 text-center">
                No
              </th>
              <th scope="col" className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => handleSort("name")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-body hover:text-charcoal-ink"
                >
                  <span>Peserta</span>
                  <SortIcon active={sortKey === "name"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5">
                WhatsApp
              </th>
              <th scope="col" className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => handleSort("tierName")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-body hover:text-charcoal-ink"
                >
                  <span>Paket</span>
                  <SortIcon active={sortKey === "tierName"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => handleSort("occupation")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-body hover:text-charcoal-ink"
                >
                  <span>Profesi</span>
                  <SortIcon active={sortKey === "occupation"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => handleSort("city")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-body hover:text-charcoal-ink"
                >
                  <span>Domisili</span>
                  <SortIcon active={sortKey === "city"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                <button
                  type="button"
                  onClick={() => handleSort("amountPaid")}
                  className="inline-flex cursor-pointer items-center justify-end gap-1.5 font-semibold text-slate-body hover:text-charcoal-ink"
                >
                  <span>Dibayar</span>
                  <SortIcon active={sortKey === "amountPaid"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => handleSort("registeredAt")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-body hover:text-charcoal-ink"
                >
                  <span>Terdaftar</span>
                  <SortIcon active={sortKey === "registeredAt"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-whisper-border">
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-5 py-10 text-center text-sm text-slate-body"
                >
                  {participants.length === 0
                    ? "Belum ada peserta yang mendaftar pada event ini."
                    : "Tidak ada peserta yang cocok dengan filter saat ini."}
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, index) => (
                <tr key={row.registrationId} className="hover:bg-[#fcfbf9]">
                  <td className="px-4 py-4 text-center tabular-nums text-xs font-medium text-slate-body">
                    {(safePage - 1) * ROWS_PER_PAGE + index + 1}
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/registrations/${row.participantKey}`}
                      className="block font-semibold text-charcoal-ink hover:text-cerulean-deep"
                    >
                      {row.name}
                    </Link>
                    <span className="text-xs text-slate-body">{row.email}</span>
                  </td>
                  <td className="px-5 py-4 tabular-nums text-xs text-charcoal-ink whitespace-nowrap">
                    {row.whatsapp}
                  </td>
                  <td className="px-5 py-4 text-sm font-medium text-charcoal-ink whitespace-nowrap">
                    {row.tierName}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span
                      title={row.occupation}
                      className="inline-flex max-w-[160px] items-center truncate rounded-full bg-[#edf7fc] px-2.5 py-1 text-xs font-medium text-cerulean-deep"
                    >
                      {formatShortOccupation(row.occupation)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-charcoal-ink whitespace-nowrap">
                    {row.city}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums font-semibold text-charcoal-ink whitespace-nowrap">
                    {formatRupiah(row.amountPaid)}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-body whitespace-nowrap">
                    {formatEventDate(row.registeredAt)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/registrations/${row.participantKey}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#d6d3cb] bg-pure-white px-3.5 py-1.5 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-deep hover:text-cerulean-deep"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Detail</span>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 ? (
        <nav
          aria-label="Navigasi halaman peserta event"
          className="flex flex-wrap items-center justify-between gap-3 pt-1"
        >
          <p className="tabular-nums text-xs text-slate-body">
            Halaman {safePage} dari {totalPages}
          </p>
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-3.5 text-xs font-semibold text-charcoal-ink hover:border-cerulean-sky hover:text-cerulean-deep disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-3.5 text-xs font-semibold text-charcoal-ink hover:border-cerulean-sky hover:text-cerulean-deep disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
