import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  PlayCircle,
  Ticket,
  Video,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { getParticipantRegistrations } from "@/lib/checkout";
import { formatEventDate, formatEventTime, formatRupiah } from "@/lib/format";

export const metadata: Metadata = {
  title: "Ruang Event Peserta",
  description:
    "Akses tiket kelas, materi PDF, rekaman video, dan sertifikat partisipasi event RuangAI.",
};

interface EventRoomPageProps {
  params: Promise<{ registrationId: string }>;
  searchParams: Promise<{ welcome?: string }>;
}

export default async function ParticipantEventRoomPage({
  params,
  searchParams,
}: EventRoomPageProps) {
  const [{ registrationId }, query, data] = await Promise.all([
    params,
    searchParams,
    getParticipantRegistrations(),
  ]);

  const item = data.registrations.find(
    (entry) => entry.registration.id === registrationId,
  );

  if (!item) {
    notFound();
  }

  const { registration, event, tier, order } = item;
  const isOnline = event.format === "online";

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-[1040px] px-6 py-10 lg:px-8 lg:py-12"
      >
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke dashboard peserta</span>
        </Link>

        {query.welcome === "1" ? (
          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-md border border-[#b9e1ca] bg-status-success-bg px-4 py-3.5 text-sm text-status-success"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Pendaftaran berhasil dikonfirmasi</p>
              <p className="mt-0.5">
                Tiket kamu dengan kode {registration.ticket_code} sudah aktif. Seluruh akses kelas, materi PDF, rekaman, dan sertifikat tersedia di halaman ini.
              </p>
            </div>
          </div>
        ) : null}

        {/* Event Room Header */}
        <section className="mt-6 rounded-lg border border-[#e6e3db] bg-pure-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-whisper-border pb-5">
            <div className="flex items-center gap-2 text-sm font-medium text-charcoal-ink">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                }`}
              />
              <span>{isOnline ? "Event online" : "Workshop tatap muka"}</span>
              <span className="text-cool-stone" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-body">Paket {tier.name}</span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-status-success-bg px-3 py-1 text-xs font-semibold tabular-nums text-status-success">
              <Ticket className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{registration.ticket_code}</span>
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            {event.title}
          </h1>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
            <div className="flex items-center gap-2.5 text-slate-body">
              <Calendar
                className="h-4 w-4 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div>
                <dt className="sr-only">Tanggal</dt>
                <dd className="font-medium text-charcoal-ink">
                  {formatEventDate(event.start_at)}
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-slate-body">
              <Clock
                className="h-4 w-4 shrink-0 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div>
                <dt className="sr-only">Waktu</dt>
                <dd className="tabular-nums font-medium text-charcoal-ink">
                  {formatEventTime(event.start_at)}
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-slate-body">
              {isOnline ? (
                <Video
                  className="h-4 w-4 shrink-0 text-cerulean-deep"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <MapPin
                  className="h-4 w-4 shrink-0 text-tangerine-deep"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
              <div>
                <dt className="sr-only">Lokasi</dt>
                <dd className="font-medium text-charcoal-ink">
                  {isOnline
                    ? (event.meeting_platform ?? "Zoom Meeting")
                    : `${event.venue_name}, ${event.venue_city}`}
                </dd>
              </div>
            </div>
          </dl>

          {order ? (
            <p className="mt-5 border-t border-whisper-border pt-4 text-xs text-slate-body tabular-nums">
              Invoice {order.invoice_number} · Total dibayar{" "}
              {formatRupiah(order.total_amount)} · Status lunas
            </p>
          ) : null}
        </section>

        {/* Participant Learning Assets (Full interactive downloads, embeds, and PDF certificates built in Milestone 4) */}
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-5">
            <FileText
              className="h-5 w-5 text-cerulean-deep"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
              Materi PDF
            </h2>
            <p className="mt-1.5 text-sm text-slate-body">
              {tier.includes_materials
                ? "Tautan unduh PDF terproteksi akan aktif di Milestone 4 begitu materi diunggah admin."
                : "Paket ini tidak menyertakan unduhan materi PDF."}
            </p>
          </div>

          <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-5">
            <PlayCircle
              className="h-5 w-5 text-cerulean-deep"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
              Rekaman sesi
            </h2>
            <p className="mt-1.5 text-sm text-slate-body">
              {tier.includes_recording
                ? "Pemutar video embed YouTube atau Bunny Stream tampil di sini setelah sesi selesai."
                : "Akses rekaman tersedia pada paket yang menyertakan rekaman."}
            </p>
          </div>

          <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-5">
            <Award
              className="h-5 w-5 text-status-success"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
              Sertifikat partisipasi
            </h2>
            <p className="mt-1.5 text-sm text-slate-body">
              {event.status === "completed"
                ? "Sertifikat PDF siap diunduh."
                : "Otomatis terbuka begitu event ditandai selesai oleh admin."}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
