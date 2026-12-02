"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Lock,
  PlayCircle,
  Plus,
  Trash2,
} from "lucide-react";
import {
  addEventRecordingAction,
  completeEventAction,
  deleteEventRecordingAction,
} from "@/app/actions/admin";
import { formatEventDate, formatEventTime } from "@/lib/format";
import type { AdminEventExtended } from "@/lib/admin";
import type { EventRecordingRecord } from "@/types/database";

interface AdminEventRecordingsClientProps {
  event: AdminEventExtended;
  initialRecordings: EventRecordingRecord[];
  confirmedCount: number;
}

export function AdminEventRecordingsClient({
  event,
  initialRecordings,
  confirmedCount,
}: AdminEventRecordingsClientProps) {
  const router = useRouter();
  const [status, setStatus] = useState(event.status);
  const [recTitle, setRecTitle] = useState("");
  const [recUrl, setRecUrl] = useState("");
  const [recDuration, setRecDuration] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isBusy, startBusy] = useTransition();

  const isCompleted = status === "completed";

  function handleMarkCompleted() {
    if (isBusy || isCompleted) return;
    setError(null);
    setMessage(null);
    startBusy(async () => {
      const res = await completeEventAction(event.id);
      if (res.error) {
        setError(res.error);
        return;
      }
      setStatus("completed");
      setMessage(
        `Event ditandai selesai. ${res.issuedCount ?? 0} sertifikat peserta otomatis diterbitkan dan form rekaman kini aktif.`,
      );
      router.refresh();
    });
  }

  function handleAddRecording(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isBusy || !isCompleted) return;
    setError(null);
    setMessage(null);
    startBusy(async () => {
      const res = await addEventRecordingAction({
        eventId: event.id,
        title: recTitle,
        rawUrl: recUrl,
        durationLabel: recDuration,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setRecTitle("");
      setRecUrl("");
      setRecDuration("");
      setMessage("Rekaman video berhasil disimpan dan tampil di ruang peserta.");
      router.refresh();
    });
  }

  function handleDeleteRecording(recId: string) {
    if (isBusy) return;
    setError(null);
    setMessage(null);
    startBusy(async () => {
      const res = await deleteEventRecordingAction(event.id, recId);
      if (res.error) {
        setError(res.error);
        return;
      }
      setMessage("Rekaman video telah dihapus.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Link
              href="/admin/events"
              className="inline-flex items-center gap-1.5 font-semibold text-cerulean-deep hover:text-charcoal-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke daftar event</span>
            </Link>
            <span className="text-cool-stone" aria-hidden="true">
              /
            </span>
            <Link
              href={`/admin/events/${event.id}`}
              className="font-semibold text-slate-body hover:text-cerulean-deep"
            >
              Edit detail event
            </Link>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-3xl">
            Rekaman Video: {event.title}
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            {formatEventDate(event.start_at)} · {formatEventTime(event.start_at)} ·{" "}
            {confirmedCount} peserta terkonfirmasi
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold ${
            isCompleted
              ? "bg-status-success-bg text-status-success"
              : "bg-status-warning-bg text-status-warning"
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Event Selesai · Siap Isi Rekaman</span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Belum Selesai · Form Terkunci</span>
            </>
          )}
        </span>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl bg-status-danger-bg px-4 py-3 text-sm font-medium text-status-danger"
        >
          {error}
        </p>
      ) : null}

      {message ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl bg-status-success-bg px-4 py-3 text-sm font-medium text-status-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </p>
      ) : null}

      {isCompleted && initialRecordings.length === 0 ? (
        <div
          role="status"
          className="flex items-start gap-3.5 rounded-2xl border-2 border-vibrant-tangerine/45 bg-[#fff7ed] px-5 py-4 text-sm text-charcoal-ink"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-vibrant-tangerine"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold text-tangerine-deep">
              Rekaman video belum ditambahkan
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
              Event ini sudah berstatus Selesai. Segera masukkan link rekaman YouTube, Bunny Stream, atau Vimeo agar peserta bisa langsung menonton ulang di ruang event mereka.
            </p>
          </div>
        </div>
      ) : null}

      {!isCompleted ? (
        <section className="rounded-2xl border border-[#e6e3db] bg-pure-white p-7 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-soft-mist text-cerulean-deep">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-charcoal-ink">
            Penambahan rekaman hanya tersedia setelah event selesai
          </h2>
          <p className="mx-auto mt-2 max-w-[54ch] text-sm leading-relaxed text-slate-body">
            Saat event masih berlangsung atau belum melewati jadwal selesainya, menu pengisian rekaman terkunci otomatis agar tidak tercampur saat menyiapkan jadwal baru.
          </p>
          <button
            type="button"
            disabled={isBusy}
            onClick={handleMarkCompleted}
            className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-status-success px-6 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-[#165c38] disabled:opacity-65"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>
              {isBusy
                ? "Memproses..."
                : "Tandai Event Selesai & Buka Form Rekaman"}
            </span>
          </button>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#e6e3db] bg-pure-white p-6 lg:col-span-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-charcoal-ink">
              <Plus className="h-4 w-4 text-vibrant-tangerine" aria-hidden="true" />
              <span>Tambah Link Rekaman Baru</span>
            </h2>
            <p className="mt-1 text-xs text-slate-body">
              Tempel tautan YouTube, Bunny Stream, atau Vimeo untuk disematkan otomatis di ruang peserta.
            </p>

            <form onSubmit={handleAddRecording} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="sep-rec-title"
                  className="block text-xs font-semibold text-charcoal-ink"
                >
                  Judul rekaman *
                </label>
                <input
                  id="sep-rec-title"
                  type="text"
                  required
                  value={recTitle}
                  onChange={(e) => setRecTitle(e.target.value)}
                  placeholder="Contoh: Sesi Utama — Rekaman Penuh"
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
                />
              </div>

              <div>
                <label
                  htmlFor="sep-rec-url"
                  className="block text-xs font-semibold text-charcoal-ink"
                >
                  Link YouTube / Bunny / Vimeo *
                </label>
                <input
                  id="sep-rec-url"
                  type="url"
                  required
                  value={recUrl}
                  onChange={(e) => setRecUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
                />
              </div>

              <div>
                <label
                  htmlFor="sep-rec-dur"
                  className="block text-xs font-semibold text-charcoal-ink"
                >
                  Durasi (opsional)
                </label>
                <input
                  id="sep-rec-dur"
                  type="text"
                  value={recDuration}
                  onChange={(e) => setRecDuration(e.target.value)}
                  placeholder="Contoh: 01:45:00"
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm tabular-nums text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
                />
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2.5 text-sm font-bold text-pure-white transition-colors hover:bg-tangerine-deep disabled:opacity-70"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{isBusy ? "Menyimpan..." : "Simpan Tautan Rekaman"}</span>
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#e6e3db] bg-pure-white p-6 lg:col-span-7">
            <h2 className="flex items-center gap-2 text-base font-bold text-charcoal-ink">
              <PlayCircle className="h-4 w-4 text-cerulean-deep" aria-hidden="true" />
              <span>Daftar Rekaman Tersimpan ({initialRecordings.length})</span>
            </h2>

            {initialRecordings.length > 0 ? (
              <ul className="mt-4 divide-y divide-whisper-border border-y border-whisper-border">
                {initialRecordings.map((rec) => (
                  <li
                    key={rec.id}
                    className="flex items-center justify-between gap-4 py-3.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-charcoal-ink">
                        {rec.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-body">
                        {rec.provider.toUpperCase()}
                        {rec.duration_label ? ` · ${rec.duration_label}` : ""} ·{" "}
                        {rec.raw_url}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDeleteRecording(rec.id)}
                      aria-label={`Hapus rekaman ${rec.title}`}
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e3e0d8] text-slate-body transition-colors hover:border-status-danger/45 hover:bg-status-danger-bg hover:text-status-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-[#dcdad2] px-5 py-10 text-center text-sm text-slate-body">
                Belum ada rekaman video tersimpan untuk event ini. Tambahkan rekaman melalui form di samping.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
