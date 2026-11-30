import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Clock,
  FileText,
  PlayCircle,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { getParticipantRegistrations } from "@/lib/checkout";
import { formatEventDate, formatEventTime, formatRupiah } from "@/lib/format";

export const metadata: Metadata = {
  title: "Dashboard Peserta",
  description:
    "Kelola keikutsertaan event RuangAI, unduh materi PDF, tonton rekaman video, dan ambil sertifikat partisipasi.",
};

export default async function ParticipantDashboardPage() {
  const { registrations, pendingOrders } = await getParticipantRegistrations();

  const materialsCount = registrations.filter(
    (r) => r.tier.includes_materials,
  ).length;
  const recordingsCount = registrations.filter(
    (r) => r.tier.includes_recording,
  ).length;
  const certificatesCount = registrations.filter(
    (r) => r.event.status === "completed",
  ).length;

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-[1160px] px-6 py-10 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
              Dashboard peserta
            </h1>
            <p className="mt-1.5 text-sm text-slate-body">
              Kelola tiket event online dan tatap muka, lanjutkan pembayaran tertunda, dan buka ruang belajar.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex min-h-10 shrink-0 whitespace-nowrap items-center justify-center rounded-sm bg-cerulean-deep px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
          >
            Cari event lainnya
          </Link>
        </div>

        {/* Stat Strip (Quiet Operate Mode) */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Event terdaftar",
              value: String(registrations.length),
              icon: CalendarCheck,
            },
            {
              label: "Akses materi PDF",
              value: String(materialsCount),
              icon: FileText,
            },
            {
              label: "Akses rekaman",
              value: String(recordingsCount),
              icon: PlayCircle,
            },
            {
              label: "Sertifikat siap",
              value: String(certificatesCount),
              icon: Award,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-md border border-[#e6e3db] bg-pure-white p-5"
              >
                <div className="flex items-center justify-between text-slate-body">
                  <span className="text-xs font-medium">{item.label}</span>
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <p className="mt-2.5 text-2xl font-bold tabular-nums text-charcoal-ink">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Pending Payments */}
        {pendingOrders.length > 0 ? (
          <section className="mt-8">
            <h2 className="text-lg font-semibold text-charcoal-ink">
              Menunggu pembayaran
            </h2>
            <div className="mt-3 divide-y divide-whisper-border rounded-lg border border-[#e6e3db] bg-pure-white">
              {pendingOrders.map(({ order, event, tier }) => (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-status-warning">
                      <Clock
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>Menunggu pembayaran · {order.invoice_number}</span>
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-charcoal-ink">
                      {event.title}
                    </h3>
                    <p className="mt-0.5 tabular-nums text-sm text-slate-body">
                      Paket {tier.name} · {formatRupiah(order.total_amount)}
                    </p>
                  </div>

                  <Link
                    href={`/checkout/${order.id}`}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
                  >
                    <span>Lanjutkan bayar</span>
                    <ArrowRight
                      className="h-4 w-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Confirmed Registrations */}
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-charcoal-ink">
            Event saya
          </h2>

          {registrations.length > 0 ? (
            <div className="mt-3 divide-y divide-whisper-border rounded-lg border border-[#e6e3db] bg-pure-white">
              {registrations.map(({ registration, event, tier }) => {
                const isOnline = event.format === "online";
                return (
                  <div
                    key={registration.id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-body">
                        <span className="inline-flex items-center gap-1.5 font-medium text-charcoal-ink">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${
                              isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                            }`}
                          />
                          {isOnline ? "Online" : "Offline"}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-medium text-status-success">
                          Tiket {registration.ticket_code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Paket {tier.name}</span>
                      </div>

                      <h3 className="mt-1 text-base font-semibold text-charcoal-ink">
                        {event.title}
                      </h3>
                      <p className="mt-0.5 tabular-nums text-sm text-slate-body">
                        {formatEventDate(event.start_at)} ·{" "}
                        {formatEventTime(event.start_at)}
                      </p>
                    </div>

                    <Link
                      href={`/dashboard/events/${registration.id}`}
                      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-sm bg-cerulean-deep px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
                    >
                      <span>Buka ruang event</span>
                      <ArrowRight
                        className="h-4 w-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-3 rounded-lg border border-[#e6e3db] bg-pure-white p-8 text-center">
              <h3 className="text-base font-semibold text-charcoal-ink">
                Belum ada event yang diikuti
              </h3>
              <p className="mx-auto mt-1.5 max-w-[48ch] text-sm text-slate-body">
                Pilih event online atau workshop tatap muka dari katalog untuk mulai belajar bersama RuangAI.
              </p>
              <Link
                href="/events"
                className="mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
              >
                <span>Jelajahi katalog event</span>
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
