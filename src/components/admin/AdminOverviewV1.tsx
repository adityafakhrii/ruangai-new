import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CalendarRange,
  CheckCircle2,
  Clock,
  CreditCard,
  FileDown,
  MapPin,
  Plus,
  QrCode,
  Users,
  Video,
} from "lucide-react";
import {
  formatCurrencyIdr,
  formatEventDate,
  formatEventTime,
  getCategoryLabel,
} from "@/lib/format";
import type {
  AdminEventExtended,
  AdminRegistrantRow,
  CompletedEventMissingAssets,
} from "@/lib/admin";

export interface AdminOverviewV1Props {
  events: AdminEventExtended[];
  registrants: AdminRegistrantRow[];
  kpis: {
    activeEventsCount: number;
    onlineEventsCount: number;
    offlineEventsCount: number;
    totalRegistrants: number;
    pendingCount: number;
    netRevenue: number;
    paidCount: number;
  };
  categorySplit: Array<{
    category: string;
    eventsCount: number;
  }>;
  missingAssetAlerts: CompletedEventMissingAssets[];
}

export function AdminOverviewV1({
  events,
  registrants,
  kpis,
  categorySplit,
  missingAssetAlerts,
}: AdminOverviewV1Props) {
  const publishedEvents = events
    .filter((ev) => ev.status === "published")
    .sort(
      (a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime(),
    );

  const upcomingEvents = publishedEvents.slice(0, 6);

  const totalQuota = publishedEvents.reduce(
    (sum, ev) => sum + (ev.tiers ?? []).reduce((s, t) => s + t.quota, 0),
    0,
  );
  const totalReserved = publishedEvents.reduce(
    (sum, ev) =>
      sum + (ev.tiers ?? []).reduce((s, t) => s + t.seats_reserved, 0),
    0,
  );
  const occupancyRate =
    totalQuota > 0 ? Math.round((totalReserved / totalQuota) * 100) : 0;

  const checkedInCount = registrants.filter((r) =>
    Boolean(r.registration.checked_in_at),
  ).length;
  const offlineRegistrantsCount = registrants.filter(
    (r) => r.eventFormat === "offline",
  ).length;
  const recentRegistrants = registrants.slice(0, 6);

  const nearlyFullEvents = publishedEvents.filter((ev) => {
    const quota = (ev.tiers ?? []).reduce((s, t) => s + t.quota, 0);
    const reserved = (ev.tiers ?? []).reduce((s, t) => s + t.seats_reserved, 0);
    return quota > 0 && reserved / quota >= 0.8;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-3xl">
            Ringkasan operasional event
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Pantau jadwal event aktif, keterisian kursi, kesiapan sesi tatap muka maupun online, serta pendaftar terbaru.
          </p>
        </div>

        <Link
          href="/admin/events/new"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white shadow-[0_6px_18px_rgba(249,110,43,0.2)] transition-colors hover:bg-tangerine-deep"
        >
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Buat event baru</span>
        </Link>
      </div>

      {missingAssetAlerts.length > 0 ? (
        <div
          role="status"
          className="rounded-xl border border-status-warning/35 bg-status-warning-bg px-5 py-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-status-warning"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-charcoal-ink">
                Event selesai perlu dilengkapi materinya ({missingAssetAlerts.length})
              </p>
              <p className="mt-0.5 text-xs text-slate-body">
                Jadwal event berikut sudah lewat dan otomatis berstatus Selesai. Silakan isi rekaman sesi, materi PDF, atau prompt yang belum masuk:
              </p>
              <ul className="mt-2.5 space-y-1.5">
                {missingAssetAlerts.map((item) => {
                  const lacksRec = item.missing.includes("rekaman");
                  return (
                    <li
                      key={item.eventId}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs ${
                        lacksRec ? "border border-vibrant-tangerine/35 bg-[#fff7ed]" : "bg-pure-white/80"
                      }`}
                    >
                      <span className="font-semibold text-charcoal-ink">
                        {item.title}{" "}
                        <span className="font-bold text-tangerine-deep">
                          (belum ada: {item.missing.join(", ")})
                        </span>
                      </span>
                      <Link
                        href={
                          lacksRec
                            ? `/admin/events/${item.eventId}/recordings`
                            : `/admin/events/${item.eventId}`
                        }
                        className="font-bold text-tangerine-deep hover:underline"
                      >
                        {lacksRec ? "Isi rekaman sekarang →" : "Lengkapi sekarang →"}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {/* Top 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-5">
          <div className="flex items-center justify-between text-slate-body">
            <span className="text-xs font-medium">Event aktif</span>
            <CalendarRange
              className="h-4 w-4 text-cerulean-deep"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-charcoal-ink">
            {kpis.activeEventsCount}
          </p>
          <p className="mt-1 tabular-nums text-xs text-slate-body">
            {kpis.onlineEventsCount} online · {kpis.offlineEventsCount} tatap muka
          </p>
        </div>

        <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-5">
          <div className="flex items-center justify-between text-slate-body">
            <span className="text-xs font-medium">Pendaftar terkonfirmasi</span>
            <Users
              className="h-4 w-4 text-cerulean-deep"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-charcoal-ink">
            {kpis.totalRegistrants}
          </p>
          <p className="mt-1 tabular-nums text-xs text-slate-body">
            {checkedInCount} sudah check-in · {kpis.pendingCount} menunggu bayar
          </p>
        </div>

        <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-5">
          <div className="flex items-center justify-between text-slate-body">
            <span className="text-xs font-medium">Keterisian kursi</span>
            <CheckCircle2
              className="h-4 w-4 text-vibrant-tangerine"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-charcoal-ink">
            {occupancyRate}%
          </p>
          <p className="mt-1 tabular-nums text-xs text-slate-body">
            {totalReserved.toLocaleString("id-ID")} dari{" "}
            {totalQuota.toLocaleString("id-ID")} kursi terisi
          </p>
        </div>

        <Link
          href="/admin/finance"
          className="group rounded-xl border border-[#e6e3db] bg-pure-white p-5 transition-colors hover:border-cerulean-sky"
        >
          <div className="flex items-center justify-between text-slate-body">
            <span className="text-xs font-medium">Pendapatan bersih</span>
            <CreditCard
              className="h-4 w-4 text-slate-body transition-colors group-hover:text-cerulean-deep"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-charcoal-ink">
            {formatCurrencyIdr(kpis.netRevenue)}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 tabular-nums text-xs font-medium text-cerulean-deep">
            <span>{kpis.paidCount} transaksi lunas · Detail keuangan</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </p>
        </Link>
      </div>

      {/* Main Event Operations Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="min-w-0 overflow-hidden rounded-xl border border-[#e6e3db] bg-pure-white lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-whisper-border px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-semibold text-charcoal-ink">
                Jadwal event terdekat
              </h2>
              <p className="mt-0.5 text-xs text-slate-body">
                Pantau sisa kuota dan buka halaman pengelolaan tiap event
              </p>
            </div>
            <Link
              href="/admin/events"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
            >
              <span>Kelola semua event</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="divide-y divide-whisper-border">
            {upcomingEvents.map((ev) => {
              const quota = (ev.tiers ?? []).reduce((s, t) => s + t.quota, 0);
              const reserved = (ev.tiers ?? []).reduce(
                (s, t) => s + t.seats_reserved,
                0,
              );
              const fillPct =
                quota > 0
                  ? Math.min(100, Math.round((reserved / quota) * 100))
                  : 0;
              const isAlmostFull = fillPct >= 80;
              const isOnline = ev.format === "online";

              return (
                <li
                  key={ev.id}
                  className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-[#fcfbf9] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                          isOnline
                            ? "bg-soft-mist text-cerulean-deep"
                            : "bg-soft-apricot text-tangerine-deep"
                        }`}
                      >
                        {isOnline ? (
                          <Video className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>
                          {isOnline
                            ? ev.category === "ai_update"
                              ? "YouTube Live"
                              : "Online"
                            : (ev.venue_city ?? "Tatap Muka")}
                        </span>
                      </span>
                      <span className="font-medium text-slate-body">
                        {getCategoryLabel(ev.category)}
                      </span>
                      {isAlmostFull ? (
                        <span className="rounded-full bg-status-warning-bg px-2 py-0.5 text-[11px] font-semibold text-status-warning">
                          Hampir penuh
                        </span>
                      ) : null}
                    </div>

                    <Link
                      href={`/admin/events/${ev.id}`}
                      className="mt-1.5 block truncate text-[15px] font-semibold text-charcoal-ink hover:text-cerulean-deep"
                    >
                      {ev.title}
                    </Link>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-body">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                        <span>{formatEventDate(ev.start_at)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                        <span>{formatEventTime(ev.start_at)}</span>
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="h-1.5 max-w-[220px] flex-1 overflow-hidden rounded-full bg-whisper-border">
                        <div
                          style={{ width: `${fillPct}%` }}
                          className={`h-full rounded-full ${
                            isAlmostFull
                              ? "bg-vibrant-tangerine"
                              : "bg-cerulean-deep"
                          }`}
                        />
                      </div>
                      <span className="shrink-0 tabular-nums text-xs text-slate-body">
                        {reserved}/{quota} kursi ({fillPct}%)
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/admin/events/${ev.id}`}
                    className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-[#dce1e7] bg-pure-white px-4 py-2 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep sm:self-center"
                  >
                    <span>Kelola</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="min-w-0 space-y-5 lg:col-span-4">
          <section className="rounded-xl border border-[#e6e3db] bg-pure-white p-5 sm:p-6">
            <h2 className="text-base font-semibold text-charcoal-ink">
              Fokus operasional
            </h2>
            <p className="mt-0.5 text-xs text-slate-body">
              Pintasan cepat untuk kesiapan kelas dan peserta
            </p>

            <div className="mt-4 space-y-2.5">
              <Link
                href="/admin/registrations"
                className="flex items-start gap-3 rounded-lg border border-whisper-border bg-warm-alabaster/60 p-3.5 transition-colors hover:border-cerulean-sky hover:bg-pure-white"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-soft-apricot text-tangerine-deep">
                  <QrCode className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-charcoal-ink">
                    Check-in peserta tatap muka
                  </p>
                  <p className="mt-0.5 text-xs text-slate-body">
                    {offlineRegistrantsCount} peserta offline terdaftar · {checkedInCount} sudah hadir
                  </p>
                </div>
              </Link>

              <Link
                href="/admin/events"
                className="flex items-start gap-3 rounded-lg border border-whisper-border bg-warm-alabaster/60 p-3.5 transition-colors hover:border-cerulean-sky hover:bg-pure-white"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-soft-mist text-cerulean-deep">
                  <CalendarRange className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-charcoal-ink">
                    Materi PDF, rekaman & sertifikat
                  </p>
                  <p className="mt-0.5 text-xs text-slate-body">
                    {nearlyFullEvents.length > 0
                      ? `${nearlyFullEvents.length} event kuotanya di atas 80%`
                      : "Kelola aset kelas dan terbitkan sertifikat peserta"}
                  </p>
                </div>
              </Link>

              <Link
                href="/admin/reports"
                className="flex items-start gap-3 rounded-lg border border-whisper-border bg-warm-alabaster/60 p-3.5 transition-colors hover:border-cerulean-sky hover:bg-pure-white"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-soft-mist text-cerulean-deep">
                  <FileDown className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-charcoal-ink">
                    Ekspor daftar peserta & laporan
                  </p>
                  <p className="mt-0.5 text-xs text-slate-body">
                    Unduh CSV absensi atau cetak ringkasan program
                  </p>
                </div>
              </Link>
            </div>
          </section>

          <section className="rounded-xl border border-[#e6e3db] bg-pure-white p-5 sm:p-6">
            <h2 className="text-base font-semibold text-charcoal-ink">
              Komposisi program aktif
            </h2>
            <ul className="mt-4 space-y-3">
              {categorySplit.map((item) => (
                <li
                  key={item.category}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="font-medium text-charcoal-ink">
                    {getCategoryLabel(item.category)}
                  </span>
                  <span className="rounded-full bg-warm-alabaster px-2.5 py-0.5 tabular-nums text-xs font-semibold text-slate-body">
                    {item.eventsCount} event
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Bottom Section: Recent Registrants */}
      <section className="min-w-0 overflow-hidden rounded-xl border border-[#e6e3db] bg-pure-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-whisper-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-charcoal-ink">
              Pendaftar terbaru
            </h2>
            <p className="mt-0.5 text-xs text-slate-body">
              Peserta terkonfirmasi pada event online dan workshop tatap muka
            </p>
          </div>
          <Link
            href="/admin/registrations"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
          >
            <span>Kelola semua pendaftar</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
                <th scope="col" className="px-5 py-3 sm:px-6">
                  Peserta
                </th>
                <th scope="col" className="px-5 py-3 sm:px-6">
                  Event & Paket
                </th>
                <th scope="col" className="whitespace-nowrap px-5 py-3 sm:px-6">
                  Format
                </th>
                <th scope="col" className="whitespace-nowrap px-5 py-3 sm:px-6">
                  Kode Tiket
                </th>
                <th scope="col" className="whitespace-nowrap px-5 py-3 sm:px-6">
                  Kehadiran
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-whisper-border">
              {recentRegistrants.map((reg) => (
                <tr key={reg.registration.id} className="hover:bg-[#fcfbf9]">
                  <td className="px-5 py-3.5 sm:px-6">
                    <span className="block whitespace-nowrap font-medium text-charcoal-ink">
                      {reg.participantName}
                    </span>
                    <span className="text-xs text-slate-body">
                      {reg.participantEmail}
                    </span>
                  </td>
                  <td className="max-w-[280px] px-5 py-3.5 sm:px-6">
                    <span className="block truncate font-medium text-charcoal-ink">
                      {reg.eventTitle}
                    </span>
                    <span className="text-xs text-slate-body">
                      Paket {reg.tierName}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 sm:px-6">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        reg.eventFormat === "online"
                          ? "bg-soft-mist text-cerulean-deep"
                          : "bg-soft-apricot text-tangerine-deep"
                      }`}
                    >
                      {reg.eventFormat === "online" ? "Online" : "Tatap Muka"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-medium text-charcoal-ink sm:px-6">
                    {reg.registration.ticket_code}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 sm:px-6">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        reg.registration.checked_in_at
                          ? "bg-status-success-bg text-status-success"
                          : "bg-warm-alabaster text-slate-body"
                      }`}
                    >
                      {reg.registration.checked_in_at
                        ? "Sudah check-in"
                        : "Terdaftar"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
