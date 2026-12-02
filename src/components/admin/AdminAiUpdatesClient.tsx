"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  ExternalLink,
  ImagePlus,
  Pencil,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  deleteAiUpdateAction,
  saveAiUpdateAction,
} from "@/app/actions/ai-updates";
import { PosterCropModal } from "@/components/admin/PosterCropModal";
import { CustomDateTimeInput } from "@/components/ui/CustomDateTimeInput";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import {
  compressImageToWebp,
  formatFileSize,
} from "@/lib/image/compress-webp";
import { formatEventDate, formatEventTime } from "@/lib/format";
import {
  DEFAULT_AI_UPDATE_YOUTUBE_URL,
  type AiUpdateStatus,
  type AiUpdateWithStats,
} from "@/lib/ai-update-types";

const STATUS_OPTIONS: Array<SelectOption<AiUpdateStatus>> = [
  { value: "published", label: "Terjadwal (Akan Tayang)" },
  { value: "completed", label: "Event Selesai (Rekaman YouTube)" },
  { value: "archived", label: "Diarsipkan" },
];

function isoToWibLocal(iso?: string): string {
  const target = iso
    ? new Date(iso)
    : new Date(Date.now() + 7 * 86_400_000);
  const wib = new Date(target.getTime() + 7 * 3_600_000);
  if (!iso) {
    return `${wib.toISOString().slice(0, 10)}T19:00`;
  }
  return wib.toISOString().slice(0, 16);
}

export function AdminAiUpdatesClient({
  items,
}: {
  items: AiUpdateWithStats[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AiUpdateWithStats | null>(
    null,
  );

  // 5 Simple AI Update Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startAt, setStartAt] = useState(() => isoToWibLocal());
  const [youtubeUrl, setYoutubeUrl] = useState(DEFAULT_AI_UPDATE_YOUTUBE_URL);
  const [bannerUrl, setBannerUrl] = useState("");
  const [status, setStatus] = useState<AiUpdateStatus>("published");

  const [posterUploading, setPosterUploading] = useState(false);
  const [posterStats, setPosterStats] = useState<string | null>(null);
  const [posterError, setPosterError] = useState<string | null>(null);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Registrants inspector dialog
  const [viewRegistrantsItem, setViewRegistrantsItem] =
    useState<AiUpdateWithStats | null>(null);
  const [regSearch, setRegSearch] = useState("");

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState<AiUpdateWithStats | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  const editorDialogRef = useRef<HTMLDialogElement>(null);
  const regsDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = editorDialogRef.current;
    if (!d) return;
    if (editorOpen && !d.open) d.showModal();
    else if (!editorOpen && d.open) d.close();
  }, [editorOpen]);

  useEffect(() => {
    const d = regsDialogRef.current;
    if (!d) return;
    if (viewRegistrantsItem && !d.open) d.showModal();
    else if (!viewRegistrantsItem && d.open) d.close();
  }, [viewRegistrantsItem]);

  useEffect(() => {
    const d = deleteDialogRef.current;
    if (!d) return;
    if (deleteTarget && !d.open) d.showModal();
    else if (!deleteTarget && d.open) d.close();
  }, [deleteTarget]);

  function openCreateModal() {
    setEditingItem(null);
    setTitle("");
    setDescription("");
    setStartAt(isoToWibLocal());
    setYoutubeUrl(DEFAULT_AI_UPDATE_YOUTUBE_URL);
    setBannerUrl("");
    setStatus("published");
    setPosterStats(null);
    setPosterError(null);
    setFormError(null);
    setEditorOpen(true);
  }

  function openEditModal(item: AiUpdateWithStats) {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description);
    setStartAt(isoToWibLocal(item.start_at));
    setYoutubeUrl(item.youtube_url || DEFAULT_AI_UPDATE_YOUTUBE_URL);
    setBannerUrl(item.banner_url ?? "");
    setStatus(item.status);
    setPosterStats(null);
    setPosterError(null);
    setFormError(null);
    setEditorOpen(true);
  }

  async function uploadPosterBlob(
    blob: Blob,
    fileName: string,
    originalBytes: number,
    width: number,
    height: number,
  ) {
    setPosterError(null);
    setPosterStats(null);
    setPosterUploading(true);
    try {
      const body = new FormData();
      body.append("file", blob, fileName);
      body.append("slug", "ai-update");

      const res = await fetch("/api/admin/upload-poster", {
        method: "POST",
        body,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setPosterError(json.error ?? "Gagal mengunggah poster.");
        return;
      }

      setBannerUrl(json.url);
      setPosterStats(
        `WebP siap: ${formatFileSize(originalBytes)} -> ${formatFileSize(blob.size)} (${width}x${height})`,
      );
    } catch (err) {
      setPosterError(
        err instanceof Error ? err.message : "Gagal memproses gambar poster.",
      );
    } finally {
      setPosterUploading(false);
    }
  }

  async function handlePosterFileChange(
    e: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPosterError(null);
    setPosterStats(null);

    try {
      const dims = await new Promise<{ w: number; h: number }>(
        (resolve, reject) => {
          const url = URL.createObjectURL(file);
          const img = new window.Image();
          img.onload = () => {
            URL.revokeObjectURL(url);
            resolve({ w: img.naturalWidth, h: img.naturalHeight });
          };
          img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Gagal membaca dimensi gambar."));
          };
          img.src = url;
        },
      );

      if (Math.abs(dims.w / dims.h - 16 / 9) > 0.04) {
        setPendingCropFile(file);
        return;
      }
    } catch {
      // continue directly
    }

    setPosterUploading(true);
    try {
      const compressed = await compressImageToWebp(file);
      await uploadPosterBlob(
        compressed.blob,
        compressed.fileName,
        compressed.originalBytes,
        compressed.width,
        compressed.height,
      );
    } catch (err) {
      setPosterError(
        err instanceof Error ? err.message : "Gagal memproses gambar poster.",
      );
      setPosterUploading(false);
    }
  }

  function handleSaveSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending || posterUploading) return;
    setFormError(null);

    startTransition(async () => {
      const res = await saveAiUpdateAction({
        id: editingItem?.id,
        title,
        description,
        start_at: startAt,
        youtube_url: youtubeUrl,
        banner_url: bannerUrl,
        status,
      });

      if (res.error) {
        setFormError(res.error);
        return;
      }

      setEditorOpen(false);
      setNotice(
        editingItem
          ? `AI Update "${title}" berhasil diperbarui.`
          : `AI Update "${title}" berhasil ditambahkan.`,
      );
      router.refresh();
    });
  }

  function handleConfirmDelete() {
    if (!deleteTarget || isPending) return;
    const target = deleteTarget;
    startTransition(async () => {
      const res = await deleteAiUpdateAction(target.id);
      setDeleteTarget(null);
      if (res.error) {
        setNotice(res.error);
        return;
      }
      setNotice(`AI Update "${target.title}" telah dihapus.`);
      router.refresh();
    });
  }

  const upcomingCount = items.filter((i) => i.status === "published").length;
  const completedCount = items.filter((i) => i.status === "completed").length;
  const totalRegistrants = items.reduce(
    (sum, i) => sum + i.registeredCount,
    0,
  );

  const filteredRegistrants = viewRegistrantsItem
    ? viewRegistrantsItem.registrants.filter((r) => {
        const q = regSearch.trim().toLowerCase();
        if (!q) return true;
        return (
          r.participant_name.toLowerCase().includes(q) ||
          r.participant_email.toLowerCase().includes(q) ||
          r.participant_whatsapp.toLowerCase().includes(q)
        );
      })
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-3xl">
            Kelola AI Update
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Atur jadwal siaran YouTube Live AI Update yang serba gratis dan pantau jumlah pendaftar di tiap episode.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white shadow-[0_6px_18px_rgba(249,110,43,0.2)] transition-colors hover:bg-tangerine-deep"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah AI Update</span>
        </button>
      </div>

      {notice ? (
        <p
          role="status"
          className="rounded-xl border border-[#b9e1ca] bg-status-success-bg px-4 py-3 text-sm font-medium text-status-success"
        >
          {notice}
        </p>
      ) : null}

      {/* Monitoring KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-5">
          <span className="text-xs font-medium text-slate-body">
            Total sesi AI Update
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-charcoal-ink">
            {items.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-5">
          <span className="text-xs font-medium text-slate-body">
            Jadwal akan tayang
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-cerulean-deep">
            {upcomingCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-5">
          <span className="text-xs font-medium text-slate-body">
            Event selesai
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-charcoal-ink">
            {completedCount}
          </p>
        </div>
        <div className="rounded-xl border border-cerulean-deep/20 bg-[#f4fafd] p-5">
          <span className="text-xs font-semibold text-cerulean-deep">
            Total pendaftar AI Update
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-cerulean-deep">
            {totalRegistrants.toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      {/* Episodes List */}
      <div className="divide-y divide-whisper-border rounded-2xl border border-[#e6e3db] bg-pure-white">
        {items.map((item) => {
          const isCompleted = item.status === "completed";
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl border border-[#e3e0d8] bg-soft-mist/40 sm:w-44">
                  <Image
                    src={
                      item.banner_url || "/images/events/poster-ai-update.jpg"
                    }
                    alt={item.title}
                    fill
                    sizes="176px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                        isCompleted
                          ? "bg-[#eef2f6] text-charcoal-ink"
                          : "bg-soft-mist text-cerulean-deep"
                      }`}
                    >
                      <Radio className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {isCompleted ? "Event Selesai" : "Akan Tayang"}
                      </span>
                    </span>
                    <span className="rounded-full bg-status-success-bg px-2.5 py-0.5 font-semibold text-status-success">
                      Gratis
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-soft-apricot px-2.5 py-0.5 font-bold tabular-nums text-tangerine-deep">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      <span>{item.registeredCount} pendaftar</span>
                    </span>
                  </div>

                  <h2 className="mt-2 text-base font-bold text-charcoal-ink">
                    {item.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-body">
                    {item.description}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-body">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                      <span>{formatEventDate(item.start_at)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                      <span>{formatEventTime(item.start_at)}</span>
                    </span>
                    <a
                      href={item.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-cerulean-deep hover:underline"
                    >
                      <span>Link YouTube</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setRegSearch("");
                    setViewRegistrantsItem(item);
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#dce1e7] bg-pure-white px-4 py-1.5 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                >
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lihat pendaftar</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#dce1e7] bg-pure-white px-4 py-1.5 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Hapus ${item.title}`}
                  className="inline-flex min-h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#f2d0ce] bg-pure-white text-status-danger transition-colors hover:bg-status-danger-bg"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit AI Update Modal — Only 5 simple fields */}
      <dialog
        ref={editorDialogRef}
        aria-labelledby="ai-update-editor-title"
        onCancel={(e) => {
          e.preventDefault();
          setEditorOpen(false);
        }}
        onClick={(e) => {
          if (e.target === editorDialogRef.current) setEditorOpen(false);
        }}
        className="ruangai-modal m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-[660px] overflow-y-auto rounded-[24px] border border-[#e8e5dd] bg-pure-white p-0 text-charcoal-ink shadow-[0_24px_70px_rgba(34,44,52,0.22)]"
      >
        <form onSubmit={handleSaveSubmit} className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-whisper-border pb-4">
            <div>
              <h2
                id="ai-update-editor-title"
                className="text-lg font-bold text-charcoal-ink"
              >
                {editingItem ? "Edit AI Update" : "Tambah AI Update Baru"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-body">
                Otomatis berlabel Gratis · YouTube Live tanpa kuota kursi maupun materi tambahan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              aria-label="Tutup form"
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e3e7ec] text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {/* 1. Poster Upload + 16:9 Crop */}
            <div>
              <span className="block text-sm font-medium text-charcoal-ink">
                Poster AI Update (rasio 16:9)
              </span>
              <div className="mt-2 flex flex-col gap-4 rounded-xl border border-[#e6e3db] bg-warm-alabaster/55 p-3.5 sm:flex-row sm:items-center">
                <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-lg border border-[#e3e0d8] bg-pure-white sm:w-40">
                  <Image
                    src={bannerUrl || "/images/events/poster-ai-update.jpg"}
                    alt="Pratinjau poster AI Update"
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor="aiu-poster-upload"
                      className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-[#dce1e7] bg-pure-white px-4 py-1.5 text-xs font-semibold text-charcoal-ink hover:border-cerulean-sky hover:text-cerulean-deep ${
                        posterUploading ? "pointer-events-none opacity-60" : ""
                      }`}
                    >
                      <ImagePlus className="h-4 w-4 text-cerulean-deep" aria-hidden="true" />
                      <span>
                        {posterUploading
                          ? "Mengunggah..."
                          : bannerUrl
                            ? "Ganti poster"
                            : "Upload poster"}
                      </span>
                    </label>
                    <input
                      id="aiu-poster-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePosterFileChange}
                      disabled={posterUploading}
                      className="sr-only"
                    />
                    {bannerUrl ? (
                      <button
                        type="button"
                        onClick={() => {
                          setBannerUrl("");
                          setPosterStats(null);
                        }}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-medium text-slate-body hover:text-status-danger"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pakai bawaan</span>
                      </button>
                    ) : null}
                  </div>
                  {posterStats ? (
                    <p className="text-[11px] font-medium text-status-success">
                      {posterStats}
                    </p>
                  ) : null}
                  {posterError ? (
                    <p className="text-[11px] font-medium text-status-danger">
                      {posterError}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* 2. Judul */}
            <div>
              <label
                htmlFor="aiu-title"
                className="block text-sm font-medium text-charcoal-ink"
              >
                Judul AI Update *
              </label>
              <input
                id="aiu-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: AI Update #03: Bedah Tools AI Kerja Cepat Pekan Ini"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            </div>

            {/* 3. Tanggal & Waktu + Status */}
            <div className="grid gap-4 sm:grid-cols-2">
              <CustomDateTimeInput
                id="aiu-start"
                label="Tanggal & waktu tayang (WIB)"
                value={startAt}
                onChange={setStartAt}
              />

              <CustomSelect
                id="aiu-status"
                label="Status tayangan"
                value={status}
                options={STATUS_OPTIONS}
                onChange={setStatus}
              />
            </div>

            {/* 4. Deskripsi Singkat */}
            <div>
              <label
                htmlFor="aiu-desc"
                className="block text-sm font-medium text-charcoal-ink"
              >
                Deskripsi singkat *
              </label>
              <textarea
                id="aiu-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ringkasan topik yang akan dibahas di siaran YouTube Live minggu ini"
                className="mt-1.5 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white p-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            </div>

            {/* 5. Link Live / Rekaman YouTube */}
            <div>
              <label
                htmlFor="aiu-youtube"
                className="block text-sm font-medium text-charcoal-ink"
              >
                Link YouTube Live / Rekaman
              </label>
              <input
                id="aiu-youtube"
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder={DEFAULT_AI_UPDATE_YOUTUBE_URL}
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
              <p className="mt-1 text-xs text-slate-body">
                Jika dikosongkan, tombol otomatis mengarah ke {DEFAULT_AI_UPDATE_YOUTUBE_URL}.
              </p>
            </div>
          </div>

          {formError ? (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-status-danger-bg px-4 py-3 text-xs font-medium text-status-danger"
            >
              {formError}
            </p>
          ) : null}

          <div className="mt-6 flex justify-end gap-2.5 border-t border-whisper-border pt-4">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-[#dcdfe4] bg-pure-white px-5 text-sm font-semibold text-charcoal-ink hover:bg-warm-alabaster"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending || posterUploading}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-full bg-vibrant-tangerine px-6 text-sm font-semibold text-pure-white hover:bg-tangerine-deep disabled:opacity-60"
            >
              {isPending ? "Menyimpan..." : "Simpan AI Update"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Registrants Inspector Dialog */}
      <dialog
        ref={regsDialogRef}
        aria-labelledby="ai-update-regs-title"
        onCancel={(e) => {
          e.preventDefault();
          setViewRegistrantsItem(null);
        }}
        onClick={(e) => {
          if (e.target === regsDialogRef.current) setViewRegistrantsItem(null);
        }}
        className="ruangai-modal m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-[700px] overflow-y-auto rounded-[24px] border border-[#e8e5dd] bg-pure-white p-0 text-charcoal-ink shadow-[0_24px_70px_rgba(34,44,52,0.22)]"
      >
        {viewRegistrantsItem ? (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4 border-b border-whisper-border pb-4">
              <div>
                <p className="text-xs font-semibold text-cerulean-deep">
                  Monitoring Pendaftar AI Update
                </p>
                <h2
                  id="ai-update-regs-title"
                  className="mt-1 text-lg font-bold text-charcoal-ink"
                >
                  {viewRegistrantsItem.title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-body">
                  Total tercatat: {viewRegistrantsItem.registeredCount} peserta
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewRegistrantsItem(null)}
                aria-label="Tutup daftar pendaftar"
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e3e7ec] text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-body" aria-hidden="true" />
              <input
                type="search"
                value={regSearch}
                onChange={(e) => setRegSearch(e.target.value)}
                placeholder="Cari nama, email, atau nomor WhatsApp..."
                className="h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-10 pr-4 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
              />
            </div>

            {filteredRegistrants.length > 0 ? (
              <div className="mt-4 divide-y divide-whisper-border rounded-xl border border-[#e6e3db]">
                {filteredRegistrants.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-col justify-between gap-2 px-4 py-3 text-sm sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-charcoal-ink">
                        {r.participant_name}
                      </p>
                      <p className="text-xs text-slate-body">
                        {r.participant_email}
                        {r.participant_whatsapp
                          ? ` · ${r.participant_whatsapp}`
                          : ""}
                      </p>
                    </div>
                    <span className="text-xs tabular-nums text-slate-body">
                      {formatEventDate(r.registered_at)} ·{" "}
                      {formatEventTime(r.registered_at)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-center text-sm text-slate-body">
                Belum ada data pendaftar yang cocok dengan pencarian ini.
              </p>
            )}
          </div>
        ) : null}
      </dialog>

      {/* Delete Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="ai-update-delete-title"
        onCancel={(e) => {
          e.preventDefault();
          setDeleteTarget(null);
        }}
        onClick={(e) => {
          if (e.target === deleteDialogRef.current) setDeleteTarget(null);
        }}
        className="ruangai-modal m-auto w-[calc(100%-2rem)] max-w-[420px] rounded-[24px] border border-[#e8e5dd] bg-pure-white p-6 text-charcoal-ink shadow-[0_24px_70px_rgba(34,44,52,0.22)]"
      >
        {deleteTarget ? (
          <div>
            <h2
              id="ai-update-delete-title"
              className="text-lg font-bold text-charcoal-ink"
            >
              Hapus AI Update ini?
            </h2>
            <p className="mt-2 text-sm text-slate-body">
              Sesi &quot;{deleteTarget.title}&quot; akan dihapus dari jadwal dan halaman AI Update.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-[#dcdfe4] px-5 text-sm font-semibold text-charcoal-ink hover:bg-warm-alabaster"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-10 cursor-pointer items-center rounded-full bg-status-danger px-5 text-sm font-semibold text-pure-white hover:opacity-90 disabled:opacity-60"
              >
                {isPending ? "Menghapus..." : "Ya, hapus"}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>

      {/* Poster 16:9 Cropper */}
      <PosterCropModal
        file={pendingCropFile}
        onCancel={() => setPendingCropFile(null)}
        onConfirm={(blob, fileName, width, height) => {
          const orig = pendingCropFile?.size ?? blob.size;
          setPendingCropFile(null);
          void uploadPosterBlob(blob, fileName, orig, width, height);
        }}
      />
    </div>
  );
}
