"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { deleteMentorAction, saveMentorAction } from "@/app/actions/admin";
import { compressImageToWebp } from "@/lib/image/compress-webp";
import type { MentorRecord } from "@/types/database";

interface MentorFormState {
  id?: string;
  name: string;
  role: string;
  organization: string;
  avatar_url: string;
  experience: string;
  bio: string;
  expertise: string[];
  linkedin_url: string;
  instagram_url: string;
  website_url: string;
}

const EMPTY_FORM: MentorFormState = {
  name: "",
  role: "",
  organization: "",
  avatar_url: "",
  experience: "",
  bio: "",
  expertise: [""],
  linkedin_url: "",
  instagram_url: "",
  website_url: "",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminMentorsClient({
  initialMentors,
  eventCounts,
  openCreateOnLoad = false,
  returnTo,
}: {
  initialMentors: MentorRecord[];
  eventCounts: Record<string, number>;
  openCreateOnLoad?: boolean;
  returnTo?: string;
}) {
  const router = useRouter();
  const [mentors, setMentors] = useState<MentorRecord[]>(initialMentors);
  const [query, setQuery] = useState("");
  const [editorOpen, setEditorOpen] = useState(openCreateOnLoad);
  const [form, setForm] = useState<MentorFormState>(EMPTY_FORM);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<MentorRecord | null>(null);
  const [isPending, startTransition] = useTransition();

  const editorDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (openCreateOnLoad) {
      setForm(EMPTY_FORM);
      setFormError(null);
      setPhotoError(null);
      setEditorOpen(true);
    }
  }, [openCreateOnLoad]);

  useEffect(() => {
    const dialog = editorDialogRef.current;
    if (!dialog) return;
    if (editorOpen && !dialog.open) dialog.showModal();
    else if (!editorOpen && dialog.open) dialog.close();
  }, [editorOpen]);

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    if (confirmDelete && !dialog.open) dialog.showModal();
    else if (!confirmDelete && dialog.open) dialog.close();
  }, [confirmDelete]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mentors;
    return mentors.filter((m) => {
      const hay =
        `${m.name} ${m.role} ${m.organization} ${m.expertise.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [mentors, query]);

  function openCreate() {
    setForm(EMPTY_FORM);
    setFormError(null);
    setPhotoError(null);
    setEditorOpen(true);
  }

  function openEdit(m: MentorRecord) {
    setForm({
      id: m.id,
      name: m.name,
      role: m.role,
      organization: m.organization,
      avatar_url: m.avatar_url ?? "",
      experience: m.experience,
      bio: m.bio,
      expertise: m.expertise.length > 0 ? m.expertise : [""],
      linkedin_url: m.linkedin_url ?? "",
      instagram_url: m.instagram_url ?? "",
      website_url: m.website_url ?? "",
    });
    setFormError(null);
    setPhotoError(null);
    setEditorOpen(true);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPhotoError(null);
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageToWebp(file);
      const body = new FormData();
      body.append("file", compressed.blob, compressed.fileName);
      body.append("slug", `mentor-${form.name || "foto"}`);
      const res = await fetch("/api/admin/upload-poster", {
        method: "POST",
        body,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setPhotoError(json.error ?? "Gagal mengunggah foto mentor.");
        return;
      }
      setForm((prev) => ({ ...prev, avatar_url: json.url! }));
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : "Gagal memproses foto.",
      );
    } finally {
      setUploadingPhoto(false);
    }
  }

  function updateExpertise(index: number, value: string) {
    setForm((prev) => ({
      ...prev,
      expertise: prev.expertise.map((item, i) => (i === index ? value : item)),
    }));
  }

  function addExpertiseField() {
    setForm((prev) => ({ ...prev, expertise: [...prev.expertise, ""] }));
  }

  function removeExpertiseField(index: number) {
    setForm((prev) => {
      const next = prev.expertise.filter((_, i) => i !== index);
      return { ...prev, expertise: next.length > 0 ? next : [""] };
    });
  }

  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending) return;
    setFormError(null);
    setNotice(null);

    startTransition(async () => {
      const res = await saveMentorAction({
        id: form.id,
        name: form.name,
        role: form.role,
        organization: form.organization,
        avatar_url: form.avatar_url,
        experience: form.experience,
        bio: form.bio,
        expertise: form.expertise.map((s) => s.trim()).filter(Boolean),
        linkedin_url: form.linkedin_url,
        instagram_url: form.instagram_url,
        website_url: form.website_url,
      });

      if (res.error) {
        setFormError(res.error);
        return;
      }

      if (res.mentor) {
        setMentors((prev) => {
          const without = prev.filter((m) => m.id !== res.mentor!.id);
          return [...without, res.mentor!].sort((a, b) =>
            a.name.localeCompare(b.name, "id"),
          );
        });
        setEditorOpen(false);
        setNotice(
          form.id
            ? `Profil mentor ${res.mentor.name} berhasil diperbarui.`
            : `Mentor ${res.mentor.name} berhasil ditambahkan dan siap dipilih pada form event.`,
        );
        router.refresh();
      }
    });
  }

  function handleConfirmDelete() {
    if (!confirmDelete || isPending) return;
    const target = confirmDelete;
    setNotice(null);

    startTransition(async () => {
      const res = await deleteMentorAction(target.id);
      setConfirmDelete(null);
      if (res.error) {
        setFormError(res.error);
        return;
      }
      setMentors((prev) => prev.filter((m) => m.id !== target.id));
      setNotice(`Mentor ${target.name} berhasil dihapus.`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {returnTo ? (
        <Link
          href={returnTo}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-cerulean-deep hover:text-charcoal-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke form event</span>
        </Link>
      ) : null}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Data mentor
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Kelola profil mentor RuangAI. Mentor yang terdaftar langsung muncul pada pilihan dropdown di form event dan punya halaman profil publik sendiri.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
        >
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Tambah mentor</span>
        </button>
      </div>

      {notice ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-status-success-bg px-4 py-3 text-sm font-medium text-status-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </p>
      ) : null}

      {/* Search */}
      <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-4">
        <div className="relative max-w-md">
          <label htmlFor="mentor-search" className="sr-only">
            Cari mentor
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-body"
            aria-hidden="true"
          />
          <input
            id="mentor-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama mentor, jabatan, instansi, atau keahlian..."
            className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-10 pr-4 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
          />
        </div>
      </div>

      {/* Mobile Card List (< md) */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[#e6e3db] bg-pure-white px-5 py-10 text-center text-sm text-slate-body">
            Belum ada data mentor yang sesuai pencarian.
          </div>
        ) : (
          filtered.map((m) => (
            <article
              key={m.id}
              className="rounded-xl border border-[#e6e3db] bg-pure-white p-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-start gap-3">
                {m.avatar_url ? (
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#e3e0d8] bg-soft-mist">
                    <Image
                      src={m.avatar_url}
                      alt={m.name}
                      fill
                      sizes="48px"
                      className="object-cover object-top"
                    />
                  </div>
                ) : (
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-soft-mist text-sm font-bold text-cerulean-deep">
                    {getInitials(m.name)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    className="block cursor-pointer text-left text-sm font-bold text-cerulean-deep hover:text-charcoal-ink"
                  >
                    {m.name}
                  </button>
                  <p className="mt-0.5 text-xs leading-snug text-slate-body">
                    {m.role}
                  </p>
                  {m.organization ? (
                    <p className="mt-0.5 text-xs font-medium text-charcoal-ink">
                      {m.organization}
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 rounded-full bg-warm-alabaster px-2.5 py-1 text-xs font-semibold tabular-nums text-charcoal-ink">
                  {eventCounts[m.id] ?? 0} event
                </span>
              </div>

              {m.expertise.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {m.expertise.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#edf7fc] px-2.5 py-0.5 text-xs font-medium text-cerulean-deep"
                    >
                      {tag}
                    </span>
                  ))}
                  {m.expertise.length > 4 ? (
                    <span className="text-xs text-slate-body">
                      +{m.expertise.length - 4}
                    </span>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-whisper-border pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(m)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#dce1e7] bg-pure-white px-4 text-xs font-semibold text-charcoal-ink hover:border-cerulean-sky hover:text-cerulean-deep"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <Link
                  href={`/mentors/${m.slug}`}
                  target="_blank"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dce1e7] bg-pure-white px-4 text-xs font-semibold text-charcoal-ink hover:border-cerulean-sky hover:text-cerulean-deep"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Profil publik</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(m)}
                  aria-label={`Hapus ${m.name}`}
                  className="ml-auto inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e3e0d8] bg-pure-white text-slate-body hover:border-status-danger/45 hover:bg-status-danger-bg hover:text-status-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Desktop Mentors Table (>= md) */}
      <div className="hidden overflow-x-auto rounded-lg border border-[#e6e3db] bg-pure-white md:block">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
              <th scope="col" className="w-12 px-4 py-3.5 text-center">
                No
              </th>
              <th scope="col" className="px-5 py-3.5">
                Mentor
              </th>
              <th scope="col" className="px-5 py-3.5">
                Instansi
              </th>
              <th scope="col" className="px-5 py-3.5">
                Keahlian
              </th>
              <th scope="col" className="px-5 py-3.5 text-center">
                Event
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-whisper-border">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-sm text-slate-body"
                >
                  Belum ada data mentor yang sesuai pencarian.
                </td>
              </tr>
            ) : (
              filtered.map((m, idx) => (
                <tr key={m.id} className="hover:bg-[#fcfbf9]">
                  <td className="px-4 py-4 text-center tabular-nums text-xs font-medium text-slate-body">
                    {idx + 1}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {m.avatar_url ? (
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#e3e0d8] bg-soft-mist">
                          <Image
                            src={m.avatar_url}
                            alt={m.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-soft-mist text-xs font-bold text-cerulean-deep">
                          {getInitials(m.name)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          className="block cursor-pointer text-left font-semibold text-cerulean-deep underline decoration-cerulean-sky/50 underline-offset-2 hover:text-charcoal-ink"
                        >
                          {m.name}
                        </button>
                        <span className="block truncate text-xs text-slate-body">
                          {m.role}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-charcoal-ink whitespace-nowrap">
                    {m.organization || "-"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {m.expertise.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[#edf7fc] px-2.5 py-0.5 text-[11px] font-medium text-cerulean-deep"
                        >
                          {tag}
                        </span>
                      ))}
                      {m.expertise.length > 3 ? (
                        <span className="text-[11px] text-slate-body">
                          +{m.expertise.length - 3}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-center tabular-nums font-semibold text-charcoal-ink">
                    {eventCounts[m.id] ?? 0}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/mentors/${m.slug}`}
                        target="_blank"
                        title="Lihat profil publik mentor"
                        aria-label={`Lihat profil publik ${m.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e3e0d8] bg-pure-white text-slate-body transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(m)}
                        title="Edit profil mentor"
                        aria-label={`Edit ${m.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#e3e0d8] bg-pure-white text-slate-body transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(m)}
                        title="Hapus mentor"
                        aria-label={`Hapus ${m.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#e3e0d8] bg-pure-white text-slate-body transition-colors hover:border-status-danger/45 hover:bg-status-danger-bg hover:text-status-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Mentor Dialog */}
      <dialog
        ref={editorDialogRef}
        onCancel={(e) => {
          e.preventDefault();
          if (!isPending) setEditorOpen(false);
        }}
        className="m-auto max-h-[90dvh] w-[min(640px,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-[#e6e3db] bg-pure-white p-0 shadow-[0_24px_60px_rgba(34,44,52,0.22)] backdrop:bg-charcoal-ink/45 backdrop:backdrop-blur-[2px]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-whisper-border bg-pure-white px-6 py-4">
          <h2 className="text-lg font-bold text-charcoal-ink">
            {form.id ? "Edit profil mentor" : "Tambah mentor baru"}
          </h2>
          <button
            type="button"
            disabled={isPending}
            onClick={() => setEditorOpen(false)}
            aria-label="Tutup form mentor"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-6">
          {formError ? (
            <p
              role="alert"
              className="rounded-lg bg-status-danger-bg px-3.5 py-2.5 text-xs font-medium text-status-danger"
            >
              {formError}
            </p>
          ) : null}

          {/* Photo upload */}
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#ece9e1] bg-warm-alabaster/50 p-4">
            {form.avatar_url ? (
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#dce6ec] bg-pure-white">
                <Image
                  src={form.avatar_url}
                  alt={form.name || "Foto mentor"}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
            ) : (
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-soft-mist text-base font-bold text-cerulean-deep">
                {getInitials(form.name || "Mentor")}
              </span>
            )}
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#dce6ec] bg-pure-white px-3.5 text-xs font-semibold text-cerulean-deep transition-colors hover:bg-soft-mist/40">
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {uploadingPhoto ? "Mengunggah..." : "Unggah foto profil"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingPhoto}
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
                {form.avatar_url ? (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, avatar_url: "" }))}
                    className="cursor-pointer text-xs font-medium text-slate-body hover:text-status-danger"
                  >
                    Hapus foto
                  </button>
                ) : null}
              </div>
              <p className="text-[11px] text-slate-body">
                Foto rasio 1:1 (JPG/PNG/WebP), otomatis dikompresi ke WebP.
              </p>
              {photoError ? (
                <p className="text-xs text-status-danger">{photoError}</p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="mentor-name"
                className="block text-xs font-medium text-charcoal-ink"
              >
                Nama lengkap *
              </label>
              <input
                id="mentor-name"
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Contoh: Raka Pratama"
                className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mentor-role"
                className="block text-xs font-medium text-charcoal-ink"
              >
                Peran / Jabatan *
              </label>
              <input
                id="mentor-role"
                type="text"
                required
                value={form.role}
                onChange={(e) =>
                  setForm((p) => ({ ...p, role: e.target.value }))
                }
                placeholder="Contoh: Senior AI Automation Engineer"
                className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mentor-org"
                className="block text-xs font-medium text-charcoal-ink"
              >
                Perusahaan / Instansi
              </label>
              <input
                id="mentor-org"
                type="text"
                value={form.organization}
                onChange={(e) =>
                  setForm((p) => ({ ...p, organization: e.target.value }))
                }
                placeholder="Contoh: CODEPOLITAN"
                className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mentor-exp"
                className="block text-xs font-medium text-charcoal-ink"
              >
                Ringkasan pengalaman
              </label>
              <input
                id="mentor-exp"
                type="text"
                value={form.experience}
                onChange={(e) =>
                  setForm((p) => ({ ...p, experience: e.target.value }))
                }
                placeholder="Contoh: 8+ tahun di engineering & produk digital"
                className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="mentor-bio"
              className="block text-xs font-medium text-charcoal-ink"
            >
              Tentang mentor (bio singkat) *
            </label>
            <textarea
              id="mentor-bio"
              rows={3}
              required
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Ceritakan latar belakang dan fokus bidang yang biasa dibimbing mentor ini..."
              className="mt-1 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white p-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
            />
          </div>

          {/* Per-item Expertise Inputs */}
          <div>
            <div className="flex items-center justify-between">
              <span className="block text-xs font-medium text-charcoal-ink">
                Bidang keahlian
              </span>
              <button
                type="button"
                onClick={addExpertiseField}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah keahlian</span>
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {form.expertise.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateExpertise(idx, e.target.value)}
                    placeholder={`Keahlian ${idx + 1}, misal: Prompt Engineering`}
                    className="h-9 flex-1 rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                  />
                  {form.expertise.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeExpertiseField(idx)}
                      aria-label={`Hapus keahlian ${idx + 1}`}
                      className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-[#e3e0d8] text-slate-body hover:border-status-danger/40 hover:text-status-danger"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="mentor-linkedin"
                className="block text-xs font-medium text-charcoal-ink"
              >
                LinkedIn (opsional)
              </label>
              <input
                id="mentor-linkedin"
                type="url"
                value={form.linkedin_url}
                onChange={(e) =>
                  setForm((p) => ({ ...p, linkedin_url: e.target.value }))
                }
                placeholder="https://linkedin.com/in/..."
                className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3 text-xs text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="mentor-ig"
                className="block text-xs font-medium text-charcoal-ink"
              >
                Instagram (opsional)
              </label>
              <input
                id="mentor-ig"
                type="url"
                value={form.instagram_url}
                onChange={(e) =>
                  setForm((p) => ({ ...p, instagram_url: e.target.value }))
                }
                placeholder="https://instagram.com/..."
                className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3 text-xs text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="mentor-web"
                className="block text-xs font-medium text-charcoal-ink"
              >
                Website / Portofolio
              </label>
              <input
                id="mentor-web"
                type="url"
                value={form.website_url}
                onChange={(e) =>
                  setForm((p) => ({ ...p, website_url: e.target.value }))
                }
                placeholder="https://..."
                className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3 text-xs text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-whisper-border pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() => setEditorOpen(false)}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2 text-sm font-semibold text-charcoal-ink hover:bg-warm-alabaster"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending || uploadingPhoto}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-vibrant-tangerine px-6 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep disabled:opacity-65"
            >
              {isPending
                ? "Menyimpan..."
                : form.id
                  ? "Simpan perubahan"
                  : "Simpan mentor"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Delete Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        onCancel={(e) => {
          e.preventDefault();
          if (!isPending) setConfirmDelete(null);
        }}
        className="m-auto w-[min(420px,calc(100vw-2rem))] rounded-2xl border border-[#e6e3db] bg-pure-white p-6 shadow-[0_24px_60px_rgba(34,44,52,0.22)] backdrop:bg-charcoal-ink/45"
      >
        <h2 className="text-lg font-bold text-charcoal-ink">
          Hapus profil mentor?
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-body">
          Mentor{" "}
          <span className="font-semibold text-charcoal-ink">
            {confirmDelete?.name}
          </span>{" "}
          akan dihapus dari daftar pilihan mentor RuangAI.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isPending}
            onClick={() => setConfirmDelete(null)}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2 text-sm font-semibold text-charcoal-ink hover:bg-warm-alabaster"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleConfirmDelete}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-status-danger px-5 py-2 text-sm font-semibold text-pure-white hover:bg-[#9c2420]"
          >
            {isPending ? "Menghapus..." : "Ya, hapus"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
