"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Download, Search } from "lucide-react";
import { toggleCheckInAction } from "@/app/actions/admin";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import { formatRupiah } from "@/lib/format";
import type { AdminRegistrantRow } from "@/lib/admin";
import type { EventFormat } from "@/types/database";

const FORMAT_OPTIONS: Array<SelectOption<"all" | EventFormat>> = [
  { value: "all", label: "Semua format" },
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
];

export function AdminRegistrantsClient({
  rows,
  events,
}: {
  rows: AdminRegistrantRow[];
  events: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [eventFilter, setEventFilter] = useState("all");
  const [formatFilter, setFormatFilter] = useState<"all" | EventFormat>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const eventOptions: Array<SelectOption<string>> = useMemo(
    () => [
      { value: "all", label: "Semua event" },
      ...events.map((e) => ({ value: e.id, label: e.title })),
    ],
    [events],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (eventFilter !== "all" && row.registration.event_id !== eventFilter) {
        return false;
      }
      if (formatFilter !== "all" && row.eventFormat !== formatFilter) {
        return false;
      }
      if (q) {
        const hay = `${row.participantName} ${row.participantEmail} ${row.registration.ticket_code} ${row.eventTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, query, eventFilter, formatFilter]);

  function handleToggleCheckIn(regId: string, currentlyCheckedIn: boolean) {
    setBusyId(regId);
    startTransition(async () => {
      await toggleCheckInAction(regId, currentlyCheckedIn);
      setBusyId(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Manajemen pendaftar
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Daftar seluruh peserta terkonfirmasi, pencatatan check-in kehadiran, dan ekspor CSV.
          </p>
        </div>

        <a
          href="/api/admin/export?type=registrations"
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-sm bg-cerulean-deep px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Ekspor CSV</span>
        </a>
      </div>

      {/* Filter Toolbar */}
      <div className="grid gap-4 rounded-lg border border-[#e6e3db] bg-pure-white p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <label htmlFor="reg-search" className="sr-only">
            Cari peserta
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-body"
            aria-hidden="true"
          />
          <input
            id="reg-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, email, atau kode tiket..."
            className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-10 pr-4 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
          />
        </div>

        <div className="sm:col-span-4">
          <CustomSelect
            id="reg-event-filter"
            value={eventFilter}
            options={eventOptions}
            onChange={setEventFilter}
          />
        </div>

        <div className="sm:col-span-3">
          <CustomSelect
            id="reg-format-filter"
            value={formatFilter}
            options={FORMAT_OPTIONS}
            onChange={setFormatFilter}
          />
        </div>
      </div>

      <p className="tabular-nums text-sm text-slate-body">
        Menampilkan {filtered.length} dari {rows.length} pendaftar terkonfirmasi
      </p>

      {/* Registrants Table */}
      <div className="overflow-x-auto rounded-lg border border-[#e6e3db] bg-pure-white">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
              <th scope="col" className="px-5 py-3.5">
                Kode tiket
              </th>
              <th scope="col" className="px-5 py-3.5">
                Peserta
              </th>
              <th scope="col" className="px-5 py-3.5">
                Event & paket
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Dibayar
              </th>
              <th scope="col" className="px-5 py-3.5">
                Check-in kehadiran
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-whisper-border">
            {filtered.map((row) => {
              const checkedIn = Boolean(row.registration.checked_in_at);
              const isBusy = busyId === row.registration.id;
              return (
                <tr key={row.registration.id} className="hover:bg-[#fcfbf9]">
                  <td className="px-5 py-4 tabular-nums font-semibold text-cerulean-deep">
                    {row.registration.ticket_code}
                  </td>
                  <td className="px-5 py-4">
                    <span className="block font-medium text-charcoal-ink">
                      {row.participantName}
                    </span>
                    <span className="text-xs text-slate-body">
                      {row.participantEmail}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block max-w-[260px] truncate font-medium text-charcoal-ink">
                      {row.eventTitle}
                    </span>
                    <span className="text-xs text-slate-body">
                      {row.eventFormat === "online" ? "Online" : "Offline"} ·
                      Paket {row.tierName}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums font-semibold text-charcoal-ink">
                    {formatRupiah(row.amountPaid)}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleToggleCheckIn(row.registration.id, checkedIn)
                      }
                      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        checkedIn
                          ? "bg-status-success-bg text-status-success hover:bg-[#d5efdf]"
                          : "border border-[#dcdfe4] bg-pure-white text-slate-body hover:border-cerulean-sky hover:text-charcoal-ink"
                      }`}
                    >
                      {checkedIn ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hadir</span>
                        </>
                      ) : (
                        <span>Tandai hadir</span>
                      )}
                    </button>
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
