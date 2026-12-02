import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CalendarRange,
  CheckCircle2,
  CreditCard,
  FileText,
  MapPin,
  Megaphone,
  Plus,
  Radio,
  Tag,
  Users,
  Video,
} from "lucide-react";
import {
  formatCurrencyIdr,
  formatEventDate,
  formatEventTime,
  formatShortOccupation,
  getCategoryLabel,
} from "@/lib/format";
import type {
  AdminEventExtended,
  AdminParticipantRecord,
  CompletedEventMissingAssets,
} from "@/lib/admin";
import type { PromoBannerConfig } from "@/lib/promo-banner";
import type { AdminVoucherRecord } from "@/lib/vouchers";

export interface AdminOverviewV2Props {
  events: AdminEventExtended[];
  participants: AdminParticipantRecord[];
  kpis: {
    activeEventsCount: number;
    onlineEventsCount: number;
    offlineEventsCount: number;
    netRevenue: number;
    paidCount: number;
  };
  missingAssetAlerts: CompletedEventMissingAssets[];
  promoBanner: PromoBannerConfig;
  vouchers: AdminVoucherRecord[];
  currentMonthKey: string;
  aiUpdateStats?: {
    totalSessions: number;
    upcomingCount: number;
    totalRegistrants: number;
  };
}

function formatTimeRange(startIso: string, endIso: string): string {
  const start = formatEventTime(startIso).replace(/\s*WIB$/i, "");
  const end = formatEventTime(endIso);
  return `${start} - ${end}`;
}

function getPlaceText(ev: AdminEventExtended): string {
  if (ev.format === "online") {
    return ev.meeting_platform?.trim() || "Zoom Meeting";
  }
  const venue = ev.venue_name?.trim();
  const city = ev.venue_city?.trim();
  if (venue && city && !venue.toLowerCase().includes(city.toLowerCase())) {
    return `${venue}, ${city}`;
  }
  return venue || city || "Tatap muka";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminOverviewV2({
  events,
  participants,
  kpis,
  missingAssetAlerts,
  promoBanner,
  vouchers,
  currentMonthKey,
  aiUpdateStats,
}: AdminOverviewV2Props) {
  const publishedEvents = events
    .filter((ev) => ev.status === "published")
    .sort(
      (a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime(),
    );

  const draftEvents = events.filter((ev) => ev.status === "draft");
  const upcomingEvents = publishedEvents.slice(0, 5);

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

  const nearlyFullEvents = publishedEvents.filter((ev) => {
    const quota = (ev.tiers ?? []).reduce((s, t) => s + t.quota, 0);
    const reserved = (ev.tiers ?? []).reduce((s, t) => s + t.seats_reserved, 0);
    return quota > 0 && reserved / quota >= 0.8;
  });

  const participantsThisMonth = participants.filter((p) => {
    if (p.joinedAt.slice(0, 7) === currentMonthKey) return true;
    return p.registrations.some(
      (r) => r.registration.created_at.slice(0, 7) === currentMonthKey,
    );
  }).length;

  const uniqueCitiesCount = new Set(
    participants
      .map((p) => p.city)
      .filter((c) => c && c !== "Belum diisi"),
  ).size;

  const recentParticipants = participants.slice(0, 5);
  const activeVouchers = vouchers.filter((v) => v.is_active);

  const actionItems: Array<{
    id: string;
    href: string;
    tag: string;
    tagCls: string;
    title: string;
    detail: string;
    cta: string;
  }> = [
    ...missingAssetAlerts.map((item) => {
      const lacksRec = item.missing.includes("rekaman");
      return {
        id: `missing-${item.eventId}`,
        href: lacksRec
          ? `/admin/events/${item.eventId}/recordings`
          : `/admin/events/${item.eventId}`,
        tag: lacksRec ? "Belum isi rekaman" : "Lengkapi materi",
        tagCls: lacksRec
          ? "bg-vibrant-tangerine text-pure-white font-bold"
          : "bg-[#fff1ea] text-tangerine-deep",
        title: item.title,
        detail: `Belum ada: ${item.missing.join(", ")}`,
        cta: lacksRec ? "Isi rekaman" : "Isi sekarang",
      };
    }),
    ...nearlyFullEvents.map((ev) => {
      const quota = (ev.tiers ?? []).reduce((s, t) => s + t.quota, 0);
      const reserved = (ev.tiers ?? []).reduce((s, t) => s + t.seats_reserved, 0);
      return {
        id: `full-${ev.id}`,
        href: `/admin/events/${ev.id}`,
        tag: "Hampir penuh",
        tagCls: "bg-status-warning-bg text-status-warning",
        title: ev.title,
        detail: `${reserved} dari ${quota} kursi sudah terisi`,
        cta: "Cek kuota",
      };
    }),
    ...draftEvents.slice(0, 2).map((ev) => ({
      id: `draft-${ev.id}`,
      href: `/admin/events/${ev.id}`,
      tag: "Masih draft",
      tagCls: "bg-[#f3f4f6] text-slate-body",
      title: ev.title,
      detail: "Belum tayang di jadwal publik",
      cta: "Tinjau",
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Compact Header with Direct Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.025em] text-charcoal-ink sm:text-3xl">
            Ringkasan
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Pantau jadwal event terdekat, tugas yang perlu dilengkapi, dan database peserta terbaru.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={`/api/admin/participants/pdf?month=${currentMonthKey}`}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[#d9d6ce] bg-pure-white px-4 py-2 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-deep hover:text-cerulean-deep"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PDF peserta bulan ini</span>
          </a>
          <Link
            href="/admin/events/new"
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white shadow-[0_6px_18px_rgba(249,110,43,0.18)] transition-colors hover:bg-tangerine-deep"
          >
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>Buat event baru</span>
          </Link>
        </div>
      </div>

      {/* Actionable Inbox (only shown when something needs attention) */}
      {actionItems.length > 0 ? (
        <section
          aria-label="Perlu ditindaklanjuti"
          className="rounded-xl border border-vibrant-tangerine/30 bg-[#fffaf7] p-4 sm:p-5"
        >
          <div className="flex items-center gap-2">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-tangerine-deep"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-charcoal-ink">
              Perlu ditindaklanjuti ({actionItems.length})
            </h2>
          </div>

          <ul className="mt-3 divide-y divide-[#f2e4dc] overflow-hidden rounded-lg border border-[#f2e4dc] bg-pure-white">
            {actionItems.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${item.tagCls}`}
                  >
                    {item.tag}
                  </span>
                  <Link
                    href={item.href}
                    className="truncate text-sm font-semibold text-charcoal-ink hover:text-cerulean-deep"
                  >
                    {item.title}
                  </Link>
                  <span className="text-xs text-slate-body">
                    · {item.detail}
                  </span>
                </div>

                <Link
                  href={item.href}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* 4 Clickable Core KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/admin/events"
          className="group rounded-xl border border-[#e6e3db] bg-pure-white p-5 transition-colors hover:border-cerulean-sky"
        >
          <div className="flex items-center justify-between text-slate-body">
            <span className="text-xs font-medium">Event aktif</span>
            <CalendarRange
              className="h-4 w-4 text-cerulean-deep"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-charcoal-ink">
            {kpis.activeEventsCount}
          </p>
          <p className="mt-1 tabular-nums text-xs text-slate-body">
            {kpis.onlineEventsCount} online · {kpis.offlineEventsCount} tatap muka
          </p>
        </Link>

        <Link
          href="/admin/registrations"
          className="group rounded-xl border border-[#e6e3db] bg-pure-white p-5 transition-colors hover:border-cerulean-sky"
        >
          <div className="flex items-center justify-between text-slate-body">
            <span className="text-xs font-medium">Total peserta</span>
            <Users
              className="h-4 w-4 text-cerulean-deep"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-charcoal-ink">
            {participants.length}
          </p>
          <p className="mt-1 tabular-nums text-xs text-slate-body">
            +{participantsThisMonth} bulan ini · {uniqueCitiesCount} kota
          </p>
        </Link>

        <Link
          href="/admin/events"
          className="group rounded-xl border border-[#e6e3db] bg-pure-white p-5 transition-colors hover:border-cerulean-sky"
        >
          <div className="flex items-center justify-between text-slate-body">
            <span className="text-xs font-medium">Kursi terisi</span>
            <CheckCircle2
              className="h-4 w-4 text-vibrant-tangerine"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-charcoal-ink">
            {occupancyRate}%
          </p>
          <p className="mt-1 tabular-nums text-xs text-slate-body">
            {totalReserved.toLocaleString("id-ID")} dari{" "}
            {totalQuota.toLocaleString("id-ID")} kursi aktif
          </p>
        </Link>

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
          <p className="mt-2 text-2xl font-bold tabular-nums text-charcoal-ink">
            {formatCurrencyIdr(kpis.netRevenue)}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 tabular-nums text-xs font-medium text-cerulean-deep">
            <span>{kpis.paidCount} transaksi lunas</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </p>
        </Link>
      </div>

      {/* AI Update Monitoring Strip */}
      {aiUpdateStats ? (
        <Link
          href="/admin/ai-updates"
          className="flex flex-col justify-between gap-3 rounded-xl border border-[#dce6ec] bg-[#f4fafd] px-5 py-4 transition-colors hover:border-cerulean-sky sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pure-white text-cerulean-deep shadow-2xs">
              <Radio className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-charcoal-ink">
                Monitoring AI Update YouTube Live
              </p>
              <p className="mt-0.5 tabular-nums text-xs text-slate-body">
                {aiUpdateStats.totalSessions} sesi ({aiUpdateStats.upcomingCount} akan tayang) ·{" "}
                <strong className="font-bold text-cerulean-deep">
                  {aiUpdateStats.totalRegistrants.toLocaleString("id-ID")} pendaftar tercatat
                </strong>
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cerulean-deep">
            <span>Kelola &amp; lihat pendaftar AI Update</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>
      ) : null}

      {/* Main 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 7 Columns: Upcoming Events (Compact, Click-to-Manage) */}
        <section className="min-w-0 overflow-hidden rounded-xl border border-[#e6e3db] bg-pure-white lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-whisper-border px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-charcoal-ink">
                Jadwal event terdekat
              </h2>
              <p className="mt-0.5 text-xs text-slate-body">
                Klik judul event untuk langsung mengelola materi atau paket
              </p>
            </div>
            <Link
              href="/admin/events"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
            >
              <span>Kelola semua</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-body">
              Belum ada event aktif. Klik Buat event baru untuk memulai.
            </div>
          ) : (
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
                    className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-[#fcfbf9] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/events/${ev.id}`}
                        className="block truncate text-sm font-semibold text-cerulean-deep underline decoration-cerulean-sky/45 underline-offset-2 transition-colors hover:text-charcoal-ink hover:decoration-charcoal-ink"
                      >
                        {ev.title}
                      </Link>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-body">
                        <span className="inline-flex items-center gap-1">
                          <Calendar
                            className="h-3.5 w-3.5 text-cerulean-deep"
                            aria-hidden="true"
                          />
                          <span>{formatEventDate(ev.start_at)}</span>
                        </span>
                        <span className="tabular-nums">
                          {formatTimeRange(ev.start_at, ev.end_at)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-body">
                        <span className="inline-flex items-center gap-1">
                          {isOnline ? (
                            <Video
                              className="h-3.5 w-3.5 text-cerulean-deep"
                              aria-hidden="true"
                            />
                          ) : (
                            <MapPin
                              className="h-3.5 w-3.5 text-tangerine-deep"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{getPlaceText(ev)}</span>
                        </span>
                        <span>· {getCategoryLabel(ev.category)}</span>
                      </div>
                    </div>

                    <div className="w-full shrink-0 sm:w-32 sm:text-right">
                      <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <span className="tabular-nums text-xs font-semibold text-charcoal-ink">
                          {reserved}/{quota} kursi
                        </span>
                        <span
                          className={`tabular-nums text-[11px] font-semibold ${
                            isAlmostFull
                              ? "text-tangerine-deep"
                              : "text-slate-body"
                          }`}
                        >
                          {fillPct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-whisper-border">
                        <div
                          style={{ width: `${fillPct}%` }}
                          className={`h-full rounded-full ${
                            isAlmostFull
                              ? "bg-vibrant-tangerine"
                              : "bg-cerulean-deep"
                          }`}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right 5 Columns: Recent Participants + Promo & Voucher Status */}
        <div className="min-w-0 space-y-5 lg:col-span-5">
          {/* Recent Participants */}
          <section className="overflow-hidden rounded-xl border border-[#e6e3db] bg-pure-white">
            <div className="flex items-center justify-between gap-3 border-b border-whisper-border px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-charcoal-ink">
                  Peserta terbaru
                </h2>
                <p className="mt-0.5 text-xs text-slate-body">
                  Klik nama peserta untuk lihat profil & riwayat event
                </p>
              </div>
              <Link
                href="/admin/registrations"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
              >
                <span>Database</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {recentParticipants.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-body">
                Belum ada peserta terdaftar.
              </div>
            ) : (
              <ul className="divide-y divide-whisper-border">
                {recentParticipants.map((p) => {
                  const latestEvent = p.registrations[0]?.eventTitle;
                  return (
                    <li key={p.key}>
                      <Link
                        href={`/admin/registrations/${p.key}`}
                        className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-[#fcfbf9]"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eaf5fb] text-xs font-bold text-cerulean-deep">
                          {getInitials(p.name)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold text-charcoal-ink">
                              {p.name}
                            </span>
                            <span className="shrink-0 text-[11px] font-medium text-cerulean-deep">
                              {formatShortOccupation(p.occupation)}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-body">
                            {p.city}
                            {latestEvent ? ` · ${latestEvent}` : ""}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Promo & Voucher Live Status */}
          <section className="rounded-xl border border-[#e6e3db] bg-pure-white p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Megaphone
                  className="h-4 w-4 text-tangerine-deep"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-semibold text-charcoal-ink">
                  Promo & voucher aktif
                </h2>
              </div>
              <Link
                href="/admin/promo"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
              >
                <span>Atur promo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-3.5 space-y-3">
              <div className="rounded-lg border border-whisper-border bg-warm-alabaster/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-body">
                    Banner atas landing
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      promoBanner.enabled
                        ? "bg-status-success-bg text-status-success"
                        : "bg-[#f3f4f6] text-slate-body"
                    }`}
                  >
                    {promoBanner.enabled ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-charcoal-ink">
                  {promoBanner.text || "Belum ada teks banner."}
                </p>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-whisper-border bg-warm-alabaster/60 px-3 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-body">
                  <Tag className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                  <span>Kode voucher aktif</span>
                </span>
                <span className="font-semibold text-charcoal-ink">
                  {activeVouchers.length > 0
                    ? activeVouchers
                        .slice(0, 3)
                        .map((v) => v.code)
                        .join(", ")
                    : "Belum ada"}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
