import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  KeyRound,
  MapPin,
  Ticket,
  Video,
} from "lucide-react";
import { EventRoomWorkspace } from "@/components/dashboard/EventRoomWorkspace";
import { getEventBannerUrl } from "@/lib/event-utils";
import { getEventRoomData } from "@/lib/participant";
import { formatEventDate, formatEventTime } from "@/lib/format";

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
  const [{ registrationId }, query] = await Promise.all([params, searchParams]);
  const room = await getEventRoomData(registrationId);

  if (!room) {
    notFound();
  }

  const isOnline = room.event.format === "online";
  const isAwaitingAccess = room.registration.status === "pending_access";
  const ticketQrDataUrl =
    !isOnline && !isAwaitingAccess
      ? await QRCode.toDataURL(
        JSON.stringify({
          ticket: room.registration.ticket_code,
          event: room.event.slug,
          holder: room.recipientName,
        }),
        {
          width: 240,
          margin: 1,
          color: { dark: "#3A3A3A", light: "#FFFFFF" },
        },
      )
    : null;

  return (
    <div>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Kembali ke event saya</span>
      </Link>

      {query.welcome === "1" && !isAwaitingAccess ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-md border border-[#b9e1ca] bg-status-success-bg px-4 py-3.5 text-sm text-status-success"
        >
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Pendaftaran berhasil dikonfirmasi</p>
            <p className="mt-0.5">
              Tiket kamu dengan kode {room.registration.ticket_code} sudah aktif. Seluruh akses kelas, materi PDF, rekaman, dan sertifikat tersedia di bawah.
            </p>
          </div>
        </div>
      ) : null}

      {/* Event Room Summary Header with Visual Poster */}
      <section className="mt-5 rounded-xl border border-[#e6e3db] bg-pure-white p-5 sm:p-6">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-[#e3e0d8] bg-soft-mist/40 lg:col-span-4">
            <Image
              src={getEventBannerUrl(room.event)}
              alt={room.event.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover"
            />
          </div>

          <div className="min-w-0 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-whisper-border pb-4">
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
                <span className="text-slate-body">Paket {room.tier.name}</span>
              </div>

              {isAwaitingAccess ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-apricot px-3.5 py-1 text-xs font-bold text-tangerine-deep">
                  <KeyRound className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  <span>Menunggu kode akses</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-status-success-bg px-3 py-1 text-xs font-semibold tabular-nums text-status-success">
                  <Ticket className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>{room.registration.ticket_code}</span>
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-[-0.025em] text-charcoal-ink sm:text-[26px]">
              {room.event.title}
            </h1>

            <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[1.35fr_0.85fr_1fr]">
              <div className="flex items-center gap-3 rounded-xl border border-cerulean-deep/20 bg-[#f4fafd] px-4 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pure-white text-cerulean-deep shadow-[0_2px_8px_rgba(45,110,142,0.08)]">
                  <Calendar
                    className="h-4 w-4"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs font-semibold text-cerulean-deep">
                    Tanggal
                  </dt>
                  <dd className="mt-0.5 truncate whitespace-nowrap text-[14.5px] font-bold leading-snug text-charcoal-ink xl:text-[15px]">
                    {formatEventDate(room.event.start_at)}
                  </dd>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-tangerine-deep/20 bg-[#fff5ed] px-4 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pure-white text-tangerine-deep shadow-[0_2px_8px_rgba(249,110,43,0.1)]">
                  <Clock
                    className="h-4 w-4"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs font-semibold text-tangerine-deep">
                    Waktu
                  </dt>
                  <dd className="mt-0.5 whitespace-nowrap tabular-nums text-[14.5px] font-bold leading-snug text-charcoal-ink xl:text-[15px]">
                    {formatEventTime(room.event.start_at)}
                  </dd>
                </div>
              </div>

              <div
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                  isOnline
                    ? "border-cerulean-deep/20 bg-[#f4fafd]"
                    : "border-tangerine-deep/20 bg-[#fff5ed]"
                }`}
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pure-white shadow-[0_2px_8px_rgba(45,110,142,0.08)] ${
                    isOnline ? "text-cerulean-deep" : "text-tangerine-deep"
                  }`}
                >
                  {isOnline ? (
                    <Video
                      className="h-4 w-4"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  ) : (
                    <MapPin
                      className="h-4 w-4"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  )}
                </span>
                <div className="min-w-0">
                  <dt
                    className={`text-xs font-semibold ${
                      isOnline ? "text-cerulean-deep" : "text-tangerine-deep"
                    }`}
                  >
                    {isOnline ? "Platform" : "Lokasi"}
                  </dt>
                  <dd className="mt-0.5 truncate text-[14.5px] font-bold leading-snug text-charcoal-ink xl:text-[15px]">
                    {isOnline
                      ? (room.event.meeting_platform ?? "Zoom Meeting")
                      : `${room.event.venue_name}, ${room.event.venue_city}`}
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <EventRoomWorkspace room={room} ticketQrDataUrl={ticketQrDataUrl} />
    </div>
  );
}
