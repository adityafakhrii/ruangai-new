"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  KeyRound,
  Lock,
  MailCheck,
  MapPin,
  PlayCircle,
  Star,
  Ticket,
  Video,
  X,
} from "lucide-react";
import { redeemEventAccessCodeAction } from "@/app/actions/checkout";
import {
  submitEventFeedbackAction,
  unlockDemoCertificateAction,
} from "@/app/actions/participant";
import { CODEPOLITAN_PAYMENT_BASE_URL } from "@/lib/external-payment";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { CustomCheckbox } from "@/components/ui/CustomControls";
import { formatEventDate, formatEventTime } from "@/lib/format";
import {
  NEXT_TOPIC_OPTIONS,
  NEXT_TOPIC_PRESETS,
  OTHER_OPTION_VALUE,
} from "@/lib/onboarding-options";
import type {
  CertificateRecord,
  EventFeedbackRecord,
  EventRoomData,
} from "@/types/database";

type RoomTabId = "access" | "materials" | "recordings" | "prompts" | "certificate";

const ROOM_TABS: Array<{ id: RoomTabId; label: string }> = [
  { id: "access", label: "Akses & tiket" },
  { id: "materials", label: "Materi PDF" },
  { id: "recordings", label: "Rekaman video" },
  { id: "prompts", label: "Prompt" },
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
  const router = useRouter();
  const [accessUnlocked, setAccessUnlocked] = useState<boolean>(
    room.registration.status !== "pending_access",
  );
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [accessCodeInput, setAccessCodeInput] = useState("");
  const [accessError, setAccessError] = useState<string | null>(null);
  const [isRedeemingCode, startRedeemCode] = useTransition();

  const [activeTab, setActiveTab] = useState<RoomTabId>("access");
  const [selectedRecordingId, setSelectedRecordingId] = useState<string>(
    room.recordings[0]?.id ?? "",
  );
  const [certificate, setCertificate] = useState<CertificateRecord | null>(
    room.certificate,
  );
  const [feedback, setFeedback] = useState<EventFeedbackRecord | null>(
    room.feedback,
  );
  const [rating, setRating] = useState<number>(room.feedback?.rating ?? 5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [takeaway, setTakeaway] = useState<string>(room.feedback?.takeaway ?? "");
  const initialTopic = room.feedback?.requested_topic?.trim() ?? "";
  const isPresetTopic = (NEXT_TOPIC_PRESETS as readonly string[]).includes(
    initialTopic,
  );
  const [topicSelect, setTopicSelect] = useState<string>(
    !initialTopic
      ? ""
      : isPresetTopic
        ? initialTopic
        : OTHER_OPTION_VALUE,
  );
  const [customTopic, setCustomTopic] = useState<string>(
    initialTopic && !isPresetTopic ? initialTopic : "",
  );
  const [improvement, setImprovement] = useState<string>(
    room.feedback?.improvement ?? "",
  );
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [nameLocked, setNameLocked] = useState<boolean>(
    Boolean(room.certificateNameLocked),
  );
  const [confirmNameOpen, setConfirmNameOpen] = useState(false);
  const [nameConfirmedChecked, setNameConfirmedChecked] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [certError, setCertError] = useState<string | null>(null);
  const [isUnlocking, startUnlock] = useTransition();
  const [isSubmittingFeedback, startFeedback] = useTransition();

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const confirmDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;
    if (confirmNameOpen && !dialog.open) {
      dialog.showModal();
    } else if (!confirmNameOpen && dialog.open) {
      dialog.close();
    }
  }, [confirmNameOpen]);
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

  const resolvedTopic =
    topicSelect === OTHER_OPTION_VALUE ? customTopic.trim() : topicSelect.trim();

  function executeSubmitFeedback() {
    if (isSubmittingFeedback) return;
    setFeedbackError(null);

    startFeedback(async () => {
      const res = await submitEventFeedbackAction({
        registrationId: room.registration.id,
        rating,
        takeaway,
        requested_topic: resolvedTopic,
        improvement,
      });
      if ("error" in res && res.error) {
        setConfirmNameOpen(false);
        setFeedbackError(res.error);
        return;
      }
      if ("certificate" in res && res.certificate) {
        setCertificate(res.certificate);
      }
      if ("feedback" in res && res.feedback) {
        setFeedback(res.feedback);
      }
      setNameLocked(true);
      setConfirmNameOpen(false);
    });
  }

  function handleFeedbackSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmittingFeedback) return;
    setFeedbackError(null);

    const trimmedLength = takeaway.trim().length;
    if (trimmedLength < 25) {
      setFeedbackError(
        `Ulasan wajib minimal 25 karakter (saat ini ${trimmedLength}/25 karakter).`,
      );
      return;
    }

    if (!resolvedTopic) {
      setFeedbackError(
        "Pilih atau tuliskan topik apa lagi yang ingin kamu pelajari.",
      );
      return;
    }

    if (!nameLocked) {
      setNameConfirmedChecked(false);
      setConfirmNameOpen(true);
      return;
    }

    executeSubmitFeedback();
  }

  function handleRedeemAccessCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isRedeemingCode) return;
    setAccessError(null);

    const trimmed = accessCodeInput.trim();
    if (trimmed.length < 4) {
      setAccessError(
        "Masukkan kode akses event minimal 4 karakter yang dikirim ke email kamu.",
      );
      return;
    }

    startRedeemCode(async () => {
      const res = await redeemEventAccessCodeAction({
        registrationId: room.registration.id,
        accessCode: trimmed,
      });
      if ("error" in res && res.error) {
        setAccessError(res.error);
        return;
      }
      setAccessUnlocked(true);
      setJustUnlocked(true);
      router.refresh();
    });
  }

  if (!accessUnlocked) {
    const paymentHref = room.externalPaymentUrl || CODEPOLITAN_PAYMENT_BASE_URL;
    const quickCopyItems = [
      { key: "copy-name", label: "Nama", value: room.recipientName },
      { key: "copy-email", label: "Email", value: room.participantEmail ?? "" },
      {
        key: "copy-wa",
        label: "WhatsApp",
        value: room.participantWhatsapp ?? "",
      },
    ].filter((item) => item.value.trim().length > 0);

    return (
      <section
        aria-labelledby="access-code-gate-title"
        className="mt-6 overflow-hidden rounded-[26px] border-2 border-vibrant-tangerine/45 bg-pure-white shadow-[0_22px_56px_rgba(249,110,43,0.12)]"
      >
        <div className="flex flex-wrap items-center justify-center gap-2 bg-vibrant-tangerine px-6 py-3 text-center text-xs font-extrabold uppercase tracking-[0.12em] text-pure-white sm:text-[13px]">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          <span>Langkah Terakhir · Aktivasi Akses Event</span>
        </div>

        <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-soft-apricot text-tangerine-deep shadow-[0_10px_24px_rgba(249,110,43,0.16)]">
            <MailCheck className="h-8 w-8" strokeWidth={1.85} aria-hidden="true" />
          </span>

          <h2
            id="access-code-gate-title"
            className="mx-auto mt-5 max-w-[28ch] text-2xl font-extrabold leading-[1.2] tracking-[-0.025em] text-charcoal-ink sm:text-3xl lg:text-[34px]"
          >
            Periksa email dan masukkan kode akses event yang diberikan setelah pembayaran berhasil
          </h2>

          <p className="mx-auto mt-3.5 max-w-[60ch] text-[15px] leading-[1.7] text-slate-body sm:text-base">
            Setelah kamu menyelesaikan pembayaran di CODEPOLITAN Payment, kode akses event dikirim ke email kamu. Masukkan kode akses tersebut di bawah ini untuk langsung membuka tiket, link ruang kelas, materi PDF, rekaman video, prompt, dan sertifikat.
          </p>

          <form
            onSubmit={handleRedeemAccessCode}
            className="mx-auto mt-8 max-w-[520px] space-y-3.5 text-left"
          >
            <div>
              <label
                htmlFor="event-access-code-input"
                className="block text-center text-sm font-bold text-charcoal-ink"
              >
                Masukkan kode akses event kamu
              </label>
              <input
                id="event-access-code-input"
                type="text"
                autoComplete="off"
                value={accessCodeInput}
                onChange={(e) => {
                  setAccessCodeInput(e.target.value.toUpperCase());
                  if (accessError) setAccessError(null);
                }}
                placeholder="CONTOH: RAI-AKSES-2026"
                className="mt-2 h-14 w-full rounded-2xl border-2 border-[#dcdfe4] bg-warm-alabaster/50 px-5 text-center font-mono text-lg font-bold uppercase tracking-[0.16em] text-charcoal-ink placeholder:font-sans placeholder:text-sm placeholder:font-medium placeholder:tracking-normal placeholder:text-cool-stone focus:border-vibrant-tangerine focus:bg-pure-white focus:outline-none focus:ring-4 focus:ring-vibrant-tangerine/20"
              />
            </div>

            {accessError ? (
              <p
                role="alert"
                className="rounded-xl bg-status-danger-bg px-4 py-3 text-center text-sm font-medium text-status-danger"
              >
                {accessError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isRedeemingCode}
              className="flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-3.5 text-base font-bold text-pure-white shadow-[0_10px_26px_rgba(249,110,43,0.24)] transition-colors hover:bg-tangerine-deep disabled:cursor-wait disabled:opacity-70"
            >
              <KeyRound className="h-5 w-5" aria-hidden="true" />
              <span>
                {isRedeemingCode
                  ? "Memverifikasi kode akses..."
                  : "Aktifkan Akses Event Sekarang"}
              </span>
            </button>

            <p className="text-center text-xs text-slate-body">
              Mode simulasi aktif: masukkan kode akses apa saja minimal 4 karakter untuk membuka seluruh tab ruang event.
            </p>
          </form>

          <div className="mx-auto mt-8 max-w-[660px] rounded-2xl border border-[#e6e3db] bg-warm-alabaster/85 p-5 text-left">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-bold text-charcoal-ink">
                  Belum menyelesaikan pembayaran?
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
                  Selesaikan pembayaran melalui halaman resmi CODEPOLITAN Payment, lalu kembali ke halaman ini untuk memasukkan kode akses dari email.
                </p>
              </div>
              <a
                href={paymentHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-cerulean-deep px-5 py-2.5 text-xs font-bold text-pure-white transition-colors hover:bg-charcoal-ink sm:text-sm"
              >
                <span>Buka CODEPOLITAN Payment</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {quickCopyItems.length > 0 ? (
              <div className="mt-4 border-t border-[#e6e3db] pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-body">
                  Salin cepat data akun kamu untuk form pembayaran
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {quickCopyItems.map((item) => {
                    const isCopied = copiedKey === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => copyToClipboard(item.key, item.value)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#dce1e7] bg-pure-white px-3.5 py-1.5 text-xs font-medium text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                      >
                        <span className="text-slate-body">{item.label}:</span>
                        <span className="font-semibold">{item.value}</span>
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-status-success" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-slate-body" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mt-6">
      {justUnlocked ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-xl border border-[#b9e1ca] bg-status-success-bg px-4 py-3.5 text-sm text-status-success"
        >
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Akses event berhasil diaktifkan!</p>
            <p className="mt-0.5">
              Seluruh tab tiket, link ruang kelas, materi PDF, rekaman video, prompt, dan sertifikat sekarang sudah terbuka.
            </p>
          </div>
        </div>
      ) : null}
      {/* Pill tablist matching dashboard status filter */}
      <div
        role="tablist"
        aria-label="Menu ruang event"
        className="inline-flex flex-wrap gap-1.5 rounded-3xl border border-[#dcdad2] bg-pure-white p-1.5 shadow-[0_2px_10px_rgba(34,44,52,0.05)] sm:rounded-full"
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
              className={`inline-flex flex-none cursor-pointer items-center whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors duration-150 ${
                selected
                  ? "bg-cerulean-deep font-semibold text-pure-white shadow-sm"
                  : "font-medium text-charcoal-ink hover:bg-warm-alabaster"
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
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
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
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-cerulean-deep px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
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
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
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
                    className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-cerulean-deep px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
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

      {/* Tab 4: Practice Prompts (from Admin Event Editor) */}
      <div
        role="tabpanel"
        aria-labelledby="room-tab-prompts"
        hidden={activeTab !== "prompts"}
      >
        <div className="pt-6">
          {room.event.prompts && room.event.prompts.length > 0 ? (
            <div className="space-y-4">
              {room.event.prompts.map((item) => {
                const copyId = `prompt-${item.id}`;
                const isCopied = copiedKey === copyId;
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[#e6e3db] bg-pure-white p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-charcoal-ink">
                          {item.title}
                        </h2>
                        {item.notes ? (
                          <p className="mt-1 text-xs text-slate-body">
                            {item.notes}
                          </p>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => copyToClipboard(copyId, item.prompt)}
                        className={`inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                          isCopied
                            ? "bg-status-success-bg text-status-success"
                            : "bg-cerulean-deep text-pure-white hover:bg-charcoal-ink"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Salin prompt</span>
                          </>
                        )}
                      </button>
                    </div>

                    <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-[#e6e3db] bg-warm-alabaster p-4 font-mono text-[13.5px] leading-relaxed text-charcoal-ink">
                      {item.prompt}
                    </pre>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-8 text-center">
              <FileText
                className="mx-auto h-6 w-6 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
                Belum ada prompt untuk sesi ini
              </h2>
              <p className="mt-1 text-sm text-slate-body">
                Prompt praktik akan tampil di sini setelah ditambahkan oleh admin RuangAI.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Tab 5: Participation Certificate (Gated by Short Star Feedback) */}
      <div
        role="tabpanel"
        aria-labelledby="room-tab-certificate"
        hidden={activeTab !== "certificate"}
      >
        <div className="pt-6">
          {certificate ? (
            !feedback ? (
              <form
                onSubmit={handleFeedbackSubmit}
                className="rounded-xl border border-[#cde1ec] bg-pure-white p-6 sm:p-8"
              >
                <div className="max-w-[600px]">
                  <p className="text-xs font-semibold text-cerulean-deep">
                    Langkah terakhir sebelum unduh sertifikat
                  </p>
                  <h2 className="mt-1.5 text-xl font-bold tracking-tight text-charcoal-ink">
                    Bagikan feedback singkatmu tentang sesi ini
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-body">
                    Penilaianmu membantu tim RuangAI meningkatkan kualitas materi dan pembicara pada event berikutnya.
                  </p>

                  {/* 1-5 Star Rating */}
                  <div className="mt-6">
                    <span className="block text-sm font-medium text-charcoal-ink">
                      Seberapa bermanfaat sesi ini untukmu? *
                    </span>
                    <div
                      className="mt-2.5 flex items-center gap-2"
                      role="radiogroup"
                      aria-label="Penilaian bintang 1 sampai 5"
                    >
                      {[1, 2, 3, 4, 5].map((starValue) => {
                        const activeStar = (hoverRating || rating) >= starValue;
                        return (
                          <button
                            key={starValue}
                            type="button"
                            role="radio"
                            aria-checked={rating === starValue}
                            aria-label={`${starValue} bintang`}
                            onMouseEnter={() => setHoverRating(starValue)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(starValue)}
                            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#e6e3db] bg-warm-alabaster/70 transition-transform duration-150 hover:scale-105"
                          >
                            <Star
                              className={`h-5 w-5 transition-colors ${
                                activeStar
                                  ? "fill-vibrant-tangerine text-vibrant-tangerine"
                                  : "text-cool-stone"
                              }`}
                              strokeWidth={1.75}
                            />
                          </button>
                        );
                      })}
                      <span className="ml-2 text-xs font-semibold text-slate-body tabular-nums">
                        {rating}/5
                      </span>
                    </div>
                  </div>

                  {/* Short Required Question (minimum 25 characters) */}
                  <div className="mt-5">
                    <label
                      htmlFor="feedback-takeaway"
                      className="block text-sm font-medium text-charcoal-ink"
                    >
                      Apa hal paling bermanfaat yang kamu dapatkan dari event ini? *
                    </label>
                    <textarea
                      id="feedback-takeaway"
                      required
                      minLength={25}
                      maxLength={500}
                      rows={3}
                      value={takeaway}
                      onChange={(e) => {
                        setTakeaway(e.target.value);
                        if (feedbackError) setFeedbackError(null);
                      }}
                      placeholder="Contoh: Jadi paham cara menyusun prompt yang rapi untuk merangkum dokumen kerja sehari-hari."
                      className="mt-1.5 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white p-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
                    />
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                      <span
                        className={
                          takeaway.trim().length >= 25
                            ? "font-medium text-status-success"
                            : "font-medium text-tangerine-deep"
                        }
                      >
                        {takeaway.trim().length >= 25
                          ? "Minimal 25 karakter terpenuhi"
                          : `Wajib minimal 25 karakter untuk lanjut (${takeaway.trim().length}/25)`}
                      </span>
                      <span className="tabular-nums text-slate-body">
                        {takeaway.trim().length}/500
                      </span>
                    </div>
                  </div>

                  {/* Next Topic to Learn Dropdown + Custom Option */}
                  <div className="mt-4">
                    <CustomSelect
                      id="feedback-next-topic"
                      label="Topik apa lagi yang ingin kamu pelajari? *"
                      placeholder="Pilih topik yang kamu minati"
                      value={topicSelect}
                      options={NEXT_TOPIC_OPTIONS}
                      onChange={(val) => {
                        setTopicSelect(val);
                        if (feedbackError) setFeedbackError(null);
                      }}
                    />
                    {topicSelect === OTHER_OPTION_VALUE ? (
                      <input
                        id="feedback-next-topic-custom"
                        type="text"
                        required
                        maxLength={160}
                        placeholder="Tuliskan topik AI yang ingin kamu pelajari..."
                        value={customTopic}
                        onChange={(e) => {
                          setCustomTopic(e.target.value);
                          if (feedbackError) setFeedbackError(null);
                        }}
                        className="mt-2.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
                      />
                    ) : null}
                  </div>

                  {/* Optional Improvement */}
                  <div className="mt-4">
                    <label
                      htmlFor="feedback-improvement"
                      className="block text-sm font-medium text-charcoal-ink"
                    >
                      Saran singkat untuk event berikutnya (opsional)
                    </label>
                    <input
                      id="feedback-improvement"
                      type="text"
                      maxLength={500}
                      value={improvement}
                      onChange={(e) => setImprovement(e.target.value)}
                      placeholder="Contoh: Perbanyak sesi demo studi kasus langsung"
                      className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
                    />
                  </div>

                  {feedbackError ? (
                    <p
                      role="alert"
                      className="mt-4 rounded-lg bg-status-danger-bg px-3.5 py-2.5 text-sm text-status-danger"
                    >
                      {feedbackError}
                    </p>
                  ) : null}

                  <div className="mt-6">
                    <button
                      type="submit"
                      disabled={
                        isSubmittingFeedback ||
                        takeaway.trim().length < 25 ||
                        !resolvedTopic
                      }
                      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep disabled:cursor-not-allowed disabled:opacity-55"
                    >
                      <Award className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isSubmittingFeedback
                          ? "Membuka sertifikat..."
                          : "Kirim feedback & buka sertifikat"}
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="rounded-xl border border-[#cde1ec] bg-pure-white p-6 sm:p-8">
                <p
                  role="status"
                  className="mb-5 inline-flex items-center gap-2 rounded-full bg-status-success-bg px-3.5 py-1.5 text-xs font-semibold text-status-success"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Terima kasih atas feedback ({feedback.rating}/5 bintang). Sertifikatmu siap diunduh.
                  </span>
                </p>

                {/* Editorial Certificate Preview Sheet */}
                <div className="rounded-xl border border-cerulean-sky/60 bg-warm-alabaster p-6 sm:p-8">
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
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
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
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2.5 text-sm font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:bg-warm-alabaster"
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
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-transparent px-4 py-2.5 text-sm font-semibold text-cerulean-deep transition-colors hover:bg-soft-mist/50 hover:text-charcoal-ink"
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
            )
          ) : (
            <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-8 text-center">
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
                  className="mx-auto mt-4 max-w-md rounded-lg bg-status-danger-bg px-3.5 py-2 text-sm text-status-danger"
                >
                  {certError}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/dashboard/profile"
                  className="inline-flex min-h-11 items-center rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2.5 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
                >
                  Periksa nama sertifikat
                </Link>

                {room.isDemoMode ? (
                  <button
                    type="button"
                    disabled={isUnlocking}
                    onClick={handleDemoUnlockCertificate}
                    className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-cerulean-deep px-5 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink disabled:opacity-70"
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

      {/* First-Time Certificate Name Lock Confirmation Dialog */}
      <dialog
        ref={confirmDialogRef}
        aria-labelledby="cert-name-confirm-title"
        onCancel={(e) => {
          e.preventDefault();
          setConfirmNameOpen(false);
        }}
        onClick={(e) => {
          if (e.target === confirmDialogRef.current) {
            setConfirmNameOpen(false);
          }
        }}
        className="ruangai-modal m-auto w-[calc(100%-2rem)] max-w-[480px] rounded-[24px] border border-[#e8e5dd] bg-pure-white p-0 text-charcoal-ink shadow-[0_24px_70px_rgba(34,44,52,0.22)]"
      >
        <div className="relative px-7 pb-7 pt-8 sm:px-8">
          <button
            type="button"
            onClick={() => setConfirmNameOpen(false)}
            aria-label="Tutup peringatan nama sertifikat"
            className="absolute right-5 top-5 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e3e7ec] bg-pure-white text-slate-body transition-colors hover:border-cerulean-sky hover:bg-warm-alabaster hover:text-charcoal-ink"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>

          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-status-warning-bg text-status-warning">
            <AlertTriangle className="h-7 w-7" strokeWidth={1.85} aria-hidden="true" />
          </div>

          <h2
            id="cert-name-confirm-title"
            className="mt-4 text-center text-xl font-bold tracking-tight text-charcoal-ink"
          >
            Cek nama sertifikat kamu dulu
          </h2>

          <div className="mt-4 rounded-xl border border-[#e6e3db] bg-warm-alabaster px-4 py-3.5 text-center">
            <p className="text-xs font-medium text-slate-body">
              Nama yang akan tercetak di sertifikat:
            </p>
            <p className="mt-1 text-lg font-bold text-charcoal-ink">
              {room.recipientName}
            </p>
          </div>

          <p className="mt-4 text-center text-sm leading-relaxed text-slate-body">
            Nama sertifikat hanya bisa diubah satu kali sebelum klaim sertifikat pertama. Setelah diklaim, nama ini dikunci permanen dan tidak bisa diubah lagi untuk event berikutnya.
          </p>

          <label
            htmlFor="cert-name-confirm-checkbox"
            className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#e3e0d8] bg-warm-alabaster/60 px-3.5 py-3 text-xs leading-relaxed text-charcoal-ink"
          >
            <CustomCheckbox
              id="cert-name-confirm-checkbox"
              checked={nameConfirmedChecked}
              onChange={setNameConfirmedChecked}
              className="mt-0.5"
            />
            <span>
              Saya sudah mengecek ejaan nama di atas dan memahami bahwa nama sertifikat hanya dapat diubah satu kali.
            </span>
          </label>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Link
              href="/dashboard/profile"
              onClick={() => setConfirmNameOpen(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
            >
              Ubah nama di Profil
            </Link>
            <button
              type="button"
              disabled={!nameConfirmedChecked || isSubmittingFeedback}
              onClick={executeSubmitFeedback}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-vibrant-tangerine px-6 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep disabled:cursor-not-allowed disabled:opacity-55"
            >
              {isSubmittingFeedback
                ? "Memproses..."
                : "Ya, nama sesuai & klaim sertifikat"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
