"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Eye,
  FileText,
  Search,
} from "lucide-react";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import { formatEventDate, formatShortOccupation } from "@/lib/format";
import type { AdminParticipantRecord } from "@/lib/admin";

type SortKey =
  | "name"
  | "occupation"
  | "city"
  | "organization"
  | "totalEvents"
  | "joinedAt";
type SortDir = "asc" | "desc";

function formatMonthLabel(ym: string): string {
  const [yearStr, monthStr] = ym.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return ym;
  const date = new Date(Date.UTC(year, month - 1, 15));
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getParticipantMonths(p: AdminParticipantRecord): string[] {
  const set = new Set<string>();
  if (p.joinedAt) set.add(p.joinedAt.slice(0, 7));
  for (const r of p.registrations) {
    if (r.registration.created_at) {
      set.add(r.registration.created_at.slice(0, 7));
    }
  }
  return Array.from(set);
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

export function AdminRegistrantsClient({
  participants,
}: {
  participants: AdminParticipantRecord[];
}) {
  const [query, setQuery] = useState("");
  const [monthFilter, setMonthFilter] = useState("all");
  const [occupationFilter, setOccupationFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [referralFilter, setReferralFilter] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("joinedAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "totalEvents" || key === "joinedAt" ? "desc" : "asc");
    }
  }

  const monthOptions = useMemo<Array<SelectOption<string>>>(() => {
    const months = new Set<string>();
    for (const p of participants) {
      for (const ym of getParticipantMonths(p)) {
        months.add(ym);
      }
    }
    const sorted = Array.from(months).sort((a, b) => b.localeCompare(a));
    return [
      { value: "all", label: "Semua bulan" },
      ...sorted.map((ym) => ({ value: ym, label: formatMonthLabel(ym) })),
    ];
  }, [participants]);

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

  const referralOptions = useMemo<Array<SelectOption<string>>>(() => {
    const unique = Array.from(
      new Set(participants.map((p) => p.referralSource).filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b, "id"));
    return [
      { value: "all", label: "Semua sumber info" },
      ...unique.map((val) => ({ value: val, label: val })),
    ];
  }, [participants]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = participants.filter((p) => {
      if (monthFilter !== "all") {
        const months = getParticipantMonths(p);
        if (!months.includes(monthFilter)) return false;
      }
      if (occupationFilter !== "all" && p.occupation !== occupationFilter) {
        return false;
      }
      if (cityFilter !== "all" && p.city !== cityFilter) {
        return false;
      }
      if (referralFilter !== "all" && p.referralSource !== referralFilter) {
        return false;
      }
      if (q) {
        const hay =
          `${p.name} ${p.email} ${p.whatsapp} ${p.occupation} ${p.city} ${p.organization} ${p.referralSource}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const factor = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      switch (sortKey) {
        case "name":
          return a.name.localeCompare(b.name, "id") * factor;
        case "occupation":
          return a.occupation.localeCompare(b.occupation, "id") * factor;
        case "city":
          return a.city.localeCompare(b.city, "id") * factor;
        case "organization":
          return a.organization.localeCompare(b.organization, "id") * factor;
        case "totalEvents":
          return (a.totalEvents - b.totalEvents) * factor;
        case "joinedAt":
          return (
            (new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime()) *
            factor
          );
        default:
          return 0;
      }
    });
  }, [
    participants,
    query,
    monthFilter,
    occupationFilter,
    cityFilter,
    referralFilter,
    sortKey,
    sortDir,
  ]);

  // Quick recap stats for visible participants
  const summaryStats = useMemo(() => {
    const cityCounts = new Map<string, number>();
    const occCounts = new Map<string, number>();
    for (const p of filteredAndSorted) {
      if (p.city && p.city !== "Belum diisi") {
        cityCounts.set(p.city, (cityCounts.get(p.city) ?? 0) + 1);
      }
      if (p.occupation && p.occupation !== "Belum diisi") {
        occCounts.set(p.occupation, (occCounts.get(p.occupation) ?? 0) + 1);
      }
    }
    const topOcc = Array.from(occCounts.entries()).sort((a, b) => b[1] - a[1])[0];
    const topCity = Array.from(cityCounts.entries()).sort((a, b) => b[1] - a[1])[0];

    return {
      total: filteredAndSorted.length,
      uniqueCities: cityCounts.size,
      topOccupation: topOcc
        ? `${formatShortOccupation(topOcc[0])} (${topOcc[1]})`
        : "-",
      topCity: topCity ? `${topCity[0]} (${topCity[1]})` : "-",
    };
  }, [filteredAndSorted]);

  const pdfHref = useMemo(() => {
    const params = new URLSearchParams();
    if (monthFilter !== "all") params.set("month", monthFilter);
    if (occupationFilter !== "all") params.set("occupation", occupationFilter);
    if (cityFilter !== "all") params.set("city", cityFilter);
    if (referralFilter !== "all") params.set("referral", referralFilter);
    const qs = params.toString();
    return qs
      ? `/api/admin/participants/pdf?${qs}`
      : "/api/admin/participants/pdf";
  }, [monthFilter, occupationFilter, cityFilter, referralFilter]);

  const hasActiveFilter =
    query.trim() !== "" ||
    monthFilter !== "all" ||
    occupationFilter !== "all" ||
    cityFilter !== "all" ||
    referralFilter !== "all";

  function resetFilters() {
    setQuery("");
    setMonthFilter("all");
    setOccupationFilter("all");
    setCityFilter("all");
    setReferralFilter("all");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Database peserta
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Data terpadu seluruh peserta RuangAI. Klik Detail untuk melihat riwayat event, paket tiket, serta hasil survei AI peserta.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={pdfHref}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Unduh PDF rekap</span>
          </a>
          <a
            href="/api/admin/export?type=registrations"
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-[#d6d3cb] bg-pure-white px-4 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:border-cerulean-deep hover:text-cerulean-deep"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </a>
        </div>
      </div>

      {/* Live Rekap Mini Strip */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-body">Total peserta</p>
          <p className="mt-1 tabular-nums text-xl font-bold text-charcoal-ink">
            {summaryStats.total}
          </p>
        </div>
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-body">Sebaran kota</p>
          <p className="mt-1 tabular-nums text-xl font-bold text-charcoal-ink">
            {summaryStats.uniqueCities} kota
          </p>
        </div>
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-body">Profesi terbanyak</p>
          <p className="mt-1 truncate text-sm font-bold text-cerulean-deep">
            {summaryStats.topOccupation}
          </p>
        </div>
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-body">Domisili terbanyak</p>
          <p className="mt-1 truncate text-sm font-bold text-cerulean-deep">
            {summaryStats.topCity}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-3 rounded-lg border border-[#e6e3db] bg-pure-white p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative min-w-0 sm:col-span-2 lg:col-span-4">
            <label htmlFor="participant-search" className="sr-only">
              Cari peserta
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-body"
              aria-hidden="true"
            />
            <input
              id="participant-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, email, WhatsApp, atau instansi..."
              className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-10 pr-4 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
            />
          </div>

          <div className="min-w-0 lg:col-span-2">
            <CustomSelect
              id="participant-month-filter"
              value={monthFilter}
              options={monthOptions}
              onChange={setMonthFilter}
            />
          </div>

          <div className="min-w-0 lg:col-span-2">
            <CustomSelect
              id="participant-occupation-filter"
              value={occupationFilter}
              options={occupationOptions}
              onChange={setOccupationFilter}
            />
          </div>

          <div className="min-w-0 lg:col-span-2">
            <CustomSelect
              id="participant-city-filter"
              value={cityFilter}
              options={cityOptions}
              onChange={setCityFilter}
            />
          </div>

          <div className="min-w-0 lg:col-span-2">
            <CustomSelect
              id="participant-referral-filter"
              value={referralFilter}
              options={referralOptions}
              onChange={setReferralFilter}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-body">
          <p className="tabular-nums">
            Menampilkan {filteredAndSorted.length} dari {participants.length}{" "}
            peserta. Filter aktif otomatis ikut ke dalam file PDF rekap.
          </p>
          {hasActiveFilter ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-9 font-semibold text-cerulean-deep hover:text-charcoal-ink"
            >
              Reset semua filter
            </button>
          ) : null}
        </div>
      </div>

      {/* Mobile & Tablet Card List (< lg) */}
      <div className="space-y-3 lg:hidden">
        {filteredAndSorted.length === 0 ? (
          <div className="rounded-xl border border-[#e6e3db] bg-pure-white px-5 py-10 text-center text-sm text-slate-body">
            Tidak ada peserta yang sesuai dengan filter saat ini.
          </div>
        ) : (
          filteredAndSorted.map((p) => (
            <article
              key={p.key}
              className="rounded-xl border border-[#e6e3db] bg-pure-white p-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/admin/registrations/${p.key}`}
                    className="block text-sm font-bold text-charcoal-ink hover:text-cerulean-deep"
                  >
                    {p.name}
                  </Link>
                  <p className="truncate text-xs text-slate-body">{p.email}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#edf7fc] px-2.5 py-1 text-xs font-semibold tabular-nums text-cerulean-deep">
                  {p.totalEvents} event
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-y border-whisper-border py-2.5 text-xs">
                <div>
                  <dt className="text-slate-body">WhatsApp</dt>
                  <dd className="mt-0.5 tabular-nums font-medium text-charcoal-ink">
                    {p.whatsapp}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-body">Domisili</dt>
                  <dd className="mt-0.5 font-medium text-charcoal-ink">
                    {p.city}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-body">Profesi</dt>
                  <dd className="mt-0.5 truncate font-medium text-cerulean-deep">
                    {formatShortOccupation(p.occupation)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-body">Instansi</dt>
                  <dd className="mt-0.5 truncate font-medium text-charcoal-ink">
                    {p.organization}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-body">
                  Terdaftar {formatEventDate(p.joinedAt)}
                </span>
                <Link
                  href={`/admin/registrations/${p.key}`}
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

      {/* Desktop Participants Database Table (>= lg) */}
      <div className="hidden overflow-x-auto rounded-lg border border-[#e6e3db] bg-pure-white lg:block">
        <table className="w-full min-w-[880px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
              <th scope="col" className="w-12 px-4 py-3.5 text-center">
                No
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "name"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSort("name")}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Peserta</span>
                  <SortIcon active={sortKey === "name"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5">
                No. WhatsApp
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "occupation"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSort("occupation")}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Profesi</span>
                  <SortIcon active={sortKey === "occupation"} dir={sortDir} />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "city"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSort("city")}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Domisili</span>
                  <SortIcon active={sortKey === "city"} dir={sortDir} />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "organization"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSort("organization")}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Instansi</span>
                  <SortIcon active={sortKey === "organization"} dir={sortDir} />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "totalEvents"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5 text-center"
              >
                <button
                  type="button"
                  onClick={() => handleSort("totalEvents")}
                  className="inline-flex items-center justify-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Event</span>
                  <SortIcon active={sortKey === "totalEvents"} dir={sortDir} />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "joinedAt"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-5 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSort("joinedAt")}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-body transition-colors hover:text-charcoal-ink"
                >
                  <span>Terdaftar</span>
                  <SortIcon active={sortKey === "joinedAt"} dir={sortDir} />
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
                  colSpan={9}
                  className="px-5 py-10 text-center text-sm text-slate-body"
                >
                  Tidak ada peserta yang sesuai dengan filter saat ini.
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((p, index) => (
                <tr key={p.key} className="hover:bg-[#fcfbf9]">
                  <td className="px-4 py-4 text-center tabular-nums text-xs font-medium text-slate-body">
                    {index + 1}
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/registrations/${p.key}`}
                      className="block font-semibold text-charcoal-ink hover:text-cerulean-deep"
                    >
                      {p.name}
                    </Link>
                    <span className="text-xs text-slate-body">{p.email}</span>
                  </td>
                  <td className="px-5 py-4 tabular-nums text-xs text-charcoal-ink whitespace-nowrap">
                    {p.whatsapp}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span
                      title={p.occupation}
                      className="inline-flex max-w-[165px] items-center truncate rounded-full bg-[#edf7fc] px-2.5 py-1 text-xs font-medium text-cerulean-deep"
                    >
                      {formatShortOccupation(p.occupation)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-charcoal-ink whitespace-nowrap">
                    {p.city}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-body max-w-[180px] truncate">
                    {p.organization}
                  </td>
                  <td className="px-5 py-4 text-center tabular-nums font-semibold text-charcoal-ink">
                    {p.totalEvents}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-body whitespace-nowrap">
                    {formatEventDate(p.joinedAt)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/registrations/${p.key}`}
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
    </div>
  );
}
