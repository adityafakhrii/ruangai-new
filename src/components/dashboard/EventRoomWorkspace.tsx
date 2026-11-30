"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  Award,
  CalendarPlus,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Lock,
  MapPin,
  PlayCircle,
  Ticket,
  Video,
} from "lucide-react";
import { unlockDemoCertificateAction } from "@/app/actions/participant";
import { formatEventDate, formatEventTime } from "@/lib/format";
import type { CertificateRecord, EventRoomData } from "@/types/database";

type RoomTabId = "access" | "materials" | "recordings" | "certificate";

const ROOM_TABS: Array<{ id: RoomTabId; label: string }> = [
  { id: "access", label: "Akses & tiket" },
  { id: "materials", label: "Materi PDF" },
  { id: "recordings", label: "Rekaman video" },
  { id: "certificate", label: "Sertifikat" },
];

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "PDF";
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface EventRoomWorkspaceProps {
  room: EventRoomData;
  ticketQrDataUrl: string | null;
}

export function EventRoomWorkspace({
  room,
  ticketQrDataUrl,
}: EventRoomWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<RoomTabId>("access");
  const [selectedRecordingId, setSelectedRecordingId] = useState<string>(
    room.recordings[0]?.id ?? "",
  );
  const [certificate, setCertificate] = useState<CertificateRecord | null>(
    room.certificate,
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [certError, setCertError] = useState<string | null>(null);
  const [isUnlocking, startUnlock] = useTransition();

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isOnline = room.event.format === "online";
  const activeRecording =
    room.recordings.find((r) => r.id === selectedRecordingId) ??
    room.recordings[0] ??
    null;

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, idx: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") {
      return;
    }
    e.preventDefault();
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % ROOM_TABS.length;
    if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + ROOM_TABS.length) % ROOM_TABS.length;
    if (e.key === "Home") nextIdx = 0;
    if (e.key === "End") nextIdx = ROOM_TABS.length - 1;

    setActiveTab(ROOM_TABS[nextIdx].id);
    const targetBtn = tabRefs.current[nextIdx];
    targetBtn?.focus();
    targetBtn?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  async function copyToClipboard(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      setCopiedKey(null);
    }
  }

  function handleDemoUnlockCertificate() {
    setCertError(null);
    startUnlock(async () => {
      const res = await unlockDemoCertificateAction(room.registration.id);
      if ("error" in res && res.error) {
        setCertError(res.error);
        return;
      }
      if ("certificate" in res && res.certificate) {
        setCertificate(res.certificate);
      }
    });
  }

  return (
    <div className="mt-6">
      {/* Single-row scrollable tablist with non-color bottom border indicator (modern-web-guidance: tabs) */}
      <div
        role="tablist"
        aria-label="Menu ruang event"
        className="flex overflow-x-auto border-b border-[#e6e3db]"
      >
        {ROOM_TABS.map((tab, idx) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`room-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`relative flex-none whitespace-nowrap px-5 py-3.5 text-sm font-medium transition-colors duration-150 ${
                selected
                  ? "text-cerulean-deep after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-cerulean-deep"
                  : "text-slate-body hover:text-charcoal-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Access & E-Ticket */}
      <div
        role="tabpanel"
        aria-labelledby="room-tab-access"
        hidden={activeTab !== "access"}
      >
        <div className="pt-6">
          {isOnline ? (
            <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-6">
              <div className="flex items-start gap-3.5">
                <Video
                  className="mt-0.5 h-5 w-5 shrink-0 text-cerulean-deep"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold text-charcoal-ink">
                    Akses ruang meeting ({room.event.meeting_platform ?? "Zoom Meeting"})
                  </h2>
                  <p className="mt-1 text-sm text-slate-body">
                    Ruang meeting dibuka 15 menit sebelum jadwal dimulai pada{" "}
                    {formatEventDate(room.event.start_at)} pukul{" "}
                    <span className="tabular-nums">
                      {formatEventTime(room.event.start_at)}
                    </span>
                    .
                  </p>

                  {room.event.meeting_passcode ? (
                    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-sm bg-warm-alabaster px-4 py-2.5 text-sm">
                      <span className="text-slate-body">Passcode:</span>
                      <span className="tabular-nums font-semibold text-charcoal-ink">
                        {room.event.meeting_passcode}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(
                            "passcode",
                            room.event.meeting_passcode ?? "",
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
                      >
                        {copiedKey === "passcode" ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : null}

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {room.event.meeting_url ? (
                      <a
                        href={room.event.meeting_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
                      >
                        <span>Buka ruang meeting</span>
                        <ExternalLink
                          className="h-4 w-4"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <p className="text-sm text-status-warning">
                        Tautan meeting akan tampil di sini menjelang jadwal sesi dimulai.
                      </p>
                    )}

                    <a
                      href={`/api/registrations/${room.registration.id}/ics`}
                      className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-[#dcdfe4] bg-pure-white px-4 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
                    >
                      <CalendarPlus
                        className="h-4 w-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>Simpan ke kalender (.ics)</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Offline E-Ticket QR Card */}
              <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-6 lg:col-span-7">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-tangerine-deep">
                      <Ticket className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>E-Ticket Check-in Tatap Muka</span>
                    </p>
                    <h2 className="mt-2 text-lg font-semibold text-charcoal-ink">
                      {room.recipientName}
                    </h2>
                    <dl className="mt-3 space-y-1.5 text-sm text-slate-body">
                      <div>
                        <dt className="inline text-slate-body">Kode tiket: </dt>
                        <dd className="inline tabular-nums font-semibold text-charcoal-ink">
                          {room.registration.ticket_code}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline text-slate-body">Paket: </dt>
                        <dd className="inline font-medium text-charcoal-ink">
                          {room.tier.name}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline text-slate-body">Status: </dt>
                        <dd className="inline font-semibold text-status-success">
                          Terkonfirmasi
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-4 text-xs text-slate-body">
                      Tunjukkan kode QR di samping kepada panitia RuangAI saat registrasi ulang di lokasi acara.
                    </p>
                  </div>

                  {ticketQrDataUrl ? (
                    <div className="shrink-0 self-start rounded-md border border-whisper-border bg-pure-white p-3 sm:self-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ticketQrDataUrl}
                        alt={`QR Code E-Ticket ${room.registration.ticket_code}`}
                        width={156}
                        height={156}
                        className="h-[156px] w-[156px]"
                      />
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Venue Info Card */}
              <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-6 lg:col-span-5">
                <MapPin
                  className="h-5 w-5 text-tangerine-deep"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
                  {room.event.venue_name ?? "Lokasi workshop"}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-body">
                  {room.event.venue_address ?? room.event.venue_city}
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {room.event.maps_url ? (
                    <a
                      href={room.event.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-cerulean-deep px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
                    >
                      <span>Buka Google Maps</span>
                      <ExternalLink
                        className="h-4 w-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </a>
                  ) : null}

                  <a
                    href={`/api/registrations/${room.registration.id}/ics`}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#dcdfe4] bg-pure-white px-4 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
                  >
                    <CalendarPlus
                      className="h-4 w-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Kalender (.ics)</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tab 2: Protected PDF Materials */}
      <div
        role="tabpanel"
        aria-labelledby="room-tab-materials"
        hidden={activeTab !== "materials"}
      >
        <div className="pt-6">
          {!room.tier.includes_materials ? (
            <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-8 text-center">
              <Lock
                className="mx-auto h-6 w-6 text-slate-body"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
                Materi PDF tidak termasuk pada paket ini
              </h2>
              <p className="mt-1 text-sm text-slate-body">
                Paket {room.tier.name} hanya mencakup akses sesi utama.
              </p>
            </div>
          ) : room.materials.length > 0 ? (
            <div className="divide-y divide-whisper-border rounded-lg border border-[#e6e3db] bg-pure-white">
              {room.materials.map((material) => (
                <div
                  key={material.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-sm bg-soft-apricot text-tangerine-deep">
                      <FileText
                        className="h-5 w-5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-charcoal-ink">
                        {material.title}
                      </h2>
                      {material.description ? (
                        <p className="mt-0.5 text-sm text-slate-body">
                          {material.description}
                        </p>
                      ) : null}
                      <p className="mt-1 tabular-nums text-xs text-slate-body">
                        Dokumen PDF · {formatBytes(material.file_size_bytes)}
                      </p>
                    </div>
                  </div>

                  <a
                    href={`/api/materials/${material.id}/download`}
                    className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-sm bg-cerulean-deep px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
                  >
                    <Download
                      className="h-4 w-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Unduh PDF</span>
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-8 text-center">
              <h2 className="text-base font-semibold text-charcoal-ink">
                Materi PDF belum diunggah
              </h2>
              <p className="mt-1 text-sm text-slate-body">
                Slide dan modul praktik akan segera tersedia di sini setelah diunggah tim RuangAI.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Tab 3: Embedded Video Recordings (YouTube / Bunny Stream / Vimeo) */}
      <div
        role="tabpanel"
        aria-labelledby="room-tab-recordings"
        hidden={activeTab !== "recordings"}
      >
        <div className="pt-6">
          {!room.tier.includes_recording ? (
            <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-8 text-center">
              <Lock
                className="mx-auto h-6 w-6 text-slate-body"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
                Rekaman video tidak termasuk pada paket {room.tier.name}
              </h2>
              <p className="mt-1 text-sm text-slate-body">
                Akses rekaman penuh tersedia bagi peserta pada paket yang menyertakan rekaman video.
              </p>
            </div>
          ) : activeRecording ? (
            <div className="space-y-5">
              <div className="overflow-hidden rounded-lg border border-[#e6e3db] bg-pure-white">
                <div className="aspect-video w-full bg-[#1a1d20]">
                  <iframe
                    src={activeRecording.embed_url}
                    title={`Rekaman video: ${activeRecording.title}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
                  <div>
                    <h2 className="text-base font-semibold text-charcoal-ink">
                      {activeRecording.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-body">
                      Pemutar terproteksi · Sumber{" "}
                      {activeRecording.provider === "bunny"
                        ? "Bunny Stream"
                        : activeRecording.provider === "vimeo"
                          ? "Vimeo"
                          : "YouTube"}
                      {activeRecording.duration_label
                        ? ` · Durasi ${activeRecording.duration_label}`
                        : ""}
                    </p>
                  </div>
                </div>
              </div>

              {room.recordings.length > 1 ? (
                <div className="rounded-lg border border-[#e6e3db] bg-pure-white">
                  <div className="border-b border-whisper-border px-5 py-3">
                    <h3 className="text-sm font-semibold text-charcoal-ink">
                      Daftar rekaman sesi ({room.recordings.length})
                    </h3>
                  </div>
                  <ul className="divide-y divide-whisper-border">
                    {room.recordings.map((rec, index) => {
                      const isSelected = rec.id === activeRecording.id;
                      return (
                        <li key={rec.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedRecordingId(rec.id)}
                            className={`flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors ${
                              isSelected
                                ? "bg-[#eef7fb] text-cerulean-deep"
                                : "text-charcoal-ink hover:bg-warm-alabaster"
                            }`}
                          >
                            <span className="flex items-center gap-3 text-sm font-medium">
                              <PlayCircle
                                className="h-4 w-4 shrink-0"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              <span>
                                {index + 1}. {rec.title}
                              </span>
                            </span>
                            {rec.duration_label ? (
                              <span className="tabular-nums text-xs text-slate-body">
                                {rec.duration_label}
                              </span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-8 text-center">
              <h2 className="text-base font-semibold text-charcoal-ink">
                Rekaman belum tersedia
              </h2>
              <p className="mt-1 text-sm text-slate-body">
                Rekaman sesi akan tampil di sini setelah acara selesai dan tautan embed ditambahkan oleh tim RuangAI.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Tab 4: Participation Certificate */}
      <div
        role="tabpanel"
        aria-labelledby="room-tab-certificate"
        hidden={activeTab !== "certificate"}
      >
        <div className="pt-6">
          {certificate ? (
            <div className="rounded-lg border border-[#cde1ec] bg-pure-white p-6 sm:p-8">
              {/* Editorial Certificate Preview Sheet */}
              <div className="rounded-md border border-cerulean-sky/60 bg-warm-alabaster p-6 sm:p-8">
                <p className="text-xs font-semibold text-tangerine-deep">
                  Sertifikat Partisipasi · RuangAI by CODEPOLITAN
                </p>
                <p className="mt-4 text-xs text-slate-body">Diberikan kepada</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-charcoal-ink sm:text-3xl">
                  {certificate.recipient_name}
                </h2>
                <p className="mt-3 text-sm text-slate-body">
                  Atas partisipasi aktif sebagai peserta pada{" "}
                  <span className="font-semibold text-charcoal-ink">
                    {room.event.title}
                  </span>
                  .
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e3db] pt-4 text-xs text-slate-body">
                  <span className="tabular-nums font-semibold text-cerulean-deep">
                    No. {certificate.certificate_code}
                  </span>
                  <span>
                    Diterbitkan {formatEventDate(certificate.issued_at)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={`/api/certificates/${certificate.certificate_code}/pdf`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
                >
                  <Download
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Unduh sertifikat PDF</span>
                </a>

                <Link
                  href={`/verify/${certificate.certificate_code}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-[#dcdfe4] bg-pure-white px-4 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
                >
                  <Award
                    className="h-4 w-4 text-status-success"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Halaman verifikasi</span>
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      "verify-link",
                      `${window.location.origin}/verify/${certificate.certificate_code}`,
                    )
                  }
                  className="inline-flex min-h-11 items-center gap-1.5 px-3 py-2 text-sm font-semibold text-cerulean-deep hover:text-charcoal-ink"
                >
                  {copiedKey === "verify-link" ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Link verifikasi disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Salin link verifikasi</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-8 text-center">
              <Award
                className="mx-auto h-7 w-7 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
                Sertifikat partisipasi otomatis terbuka setelah event selesai
              </h2>
              <p className="mx-auto mt-1.5 max-w-[52ch] text-sm text-slate-body">
                Pastikan nama lengkap pada menu Profil & sertifikat sudah sesuai ejaan yang ingin dicetak pada sertifikat PDF.
              </p>

              {certError ? (
                <p
                  role="alert"
                  className="mx-auto mt-4 max-w-md rounded-sm bg-status-danger-bg px-3.5 py-2 text-sm text-status-danger"
                >
                  {certError}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/dashboard/profile"
                  className="inline-flex min-h-10 items-center rounded-sm border border-[#dcdfe4] bg-pure-white px-4 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
                >
                  Periksa nama sertifikat
                </Link>

                {room.isDemoMode ? (
                  <button
                    type="button"
                    disabled={isUnlocking}
                    onClick={handleDemoUnlockCertificate}
                    className="inline-flex min-h-10 items-center rounded-sm bg-cerulean-deep px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink disabled:opacity-70"
                  >
                    {isUnlocking
                      ? "Menerbitkan sertifikat..."
                      : "Simulasi event selesai & buka sertifikat"}
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
