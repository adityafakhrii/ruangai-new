"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  FileText,
  ImagePlus,
  Lock,
  PlayCircle,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  addEventMaterialAction,
  addEventRecordingAction,
  completeEventAction,
  deleteEventRecordingAction,
  saveEventAction,
} from "@/app/actions/admin";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import { CustomDateTimeInput } from "@/components/ui/CustomDateTimeInput";
import { CustomCheckbox } from "@/components/ui/CustomControls";
import { PosterCropModal } from "@/components/admin/PosterCropModal";
import { getEventBannerUrl, getTierDiscountPercent } from "@/lib/event-utils";
import { formatThousandsId, parseThousandsId } from "@/lib/format";
import {
  compressImageToWebp,
  formatFileSize,
} from "@/lib/image/compress-webp";
import type { AdminEventExtended } from "@/lib/admin";
import type {
  EventCategory,
  EventFormat,
  EventMaterialRecord,
  EventPromptItem,
  EventRecordingRecord,
  EventStatus,
  MentorRecord,
} from "@/types/database";

const CATEGORY_OPTIONS: Array<SelectOption<EventCategory>> = [
  { value: "webinar", label: "Webinar" },
  { value: "bootcamp", label: "Bootcamp" },
  { value: "ai_update", label: "AI Update" },
  { value: "workshop", label: "Workshop" },
];

const FORMAT_OPTIONS: Array<SelectOption<EventFormat>> = [
  { value: "online", label: "Online (Zoom / Meet)" },
  { value: "offline", label: "Offline (Tatap Muka)" },
];

const PRESET_TIER_BENEFITS = [
  "Akses sesi live interaktif",
  "Materi PDF lengkap & ringkas",
  "Rekaman video sesi penuh",
  "Template prompt siap pakai",
  "Sertifikat digital terverifikasi",
  "Sesi tanya jawab mentor",
  "Workbook latihan praktik",
  "Grup diskusi peserta",
] as const;

const STATUS_OPTIONS: Array<SelectOption<EventStatus>> = [
  { value: "draft", label: "Draft (Belum Publik)" },
  { value: "published", label: "Published (Tampil di Jadwal Event)" },
  { value: "completed", label: "Selesai (Sertifikat Aktif)" },
  { value: "archived", label: "Diarsipkan" },
];

function isoToLocalInput(
  iso: string | undefined,
  fallbackOffsetDays: number,
  fallbackTime: string,
): string {
  if (iso) {
    const wib = new Date(new Date(iso).getTime() + 7 * 3_600_000);
    return wib.toISOString().slice(0, 16);
  }
  const date = new Date(Date.now() + fallbackOffsetDays * 86_400_000);
  const wib = new Date(date.getTime() + 7 * 3_600_000);
  return `${wib.toISOString().slice(0, 10)}T${fallbackTime}`;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

interface TierDraft {
  id?: string;
  name: string;
  price: number;
  priceInput: string;
  originalPrice: number | null;
  originalPriceInput: string;
  quota: number;
  quotaInput: string;
  benefitsText: string;
  includes_materials: boolean;
  includes_recording: boolean;
  is_popular?: boolean;
}

interface EventEditorFormProps {
  mode: "create" | "edit";
  initialEvent?: AdminEventExtended;
  initialMaterials?: EventMaterialRecord[];
  initialRecordings?: EventRecordingRecord[];
  confirmedCount?: number;
  mentors?: MentorRecord[];
}

function getDefaultAudienceHint(category: EventCategory, format: EventFormat) {
  if (category === "bootcamp") {
    return {
      audience: "Peserta yang ingin praktik langsung membuat workflow AI.",
      prep: "Laptop, browser, dan akun Zoom aktif.",
    };
  }
  if (category === "ai_update") {
    return {
      audience: "Siapa saja yang ingin tahu kabar AI terbaru tiap minggu.",
      prep: "HP atau laptop dengan internet untuk YouTube Live.",
    };
  }
  if (format === "offline") {
    return {
      audience: "Peserta yang ingin dibimbing langsung tatap muka di lokasi.",
      prep: "Laptop pribadi, charger, dan tiket QR di lokasi.",
    };
  }
  return {
    audience: "Pemula hingga profesional yang ingin belajar AI dari dasar.",
    prep: "HP atau laptop dengan internet serta Zoom aktif.",
  };
}

export function EventEditorForm({
  mode,
  initialEvent,
  initialMaterials = [],
  initialRecordings = [],
  confirmedCount = 0,
  mentors = [],
}: EventEditorFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialEvent?.title ?? "");
  const [slug, setSlug] = useState(initialEvent?.slug ?? "");
  const [subtitle, setSubtitle] = useState(initialEvent?.subtitle ?? "");
  const [description, setDescription] = useState(
    initialEvent?.description ?? "",
  );
  const [category, setCategory] = useState<EventCategory>(
    initialEvent?.category ?? "webinar",
  );
  const [format, setFormat] = useState<EventFormat>(
    initialEvent?.format ?? "online",
  );
  const [status, setStatus] = useState<EventStatus>(
    initialEvent?.status ?? "published",
  );
  const [bannerUrl, setBannerUrl] = useState<string>(
    initialEvent?.banner_url ?? "",
  );
  const [posterUploading, setPosterUploading] = useState(false);
  const [posterStats, setPosterStats] = useState<string | null>(null);
  const [posterError, setPosterError] = useState<string | null>(null);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [startAt, setStartAt] = useState(() =>
    isoToLocalInput(initialEvent?.start_at, 7, "09:00"),
  );
  const [endAt, setEndAt] = useState(() =>
    isoToLocalInput(initialEvent?.end_at, 7, "11:30"),
  );
  const [selectedMentorIds, setSelectedMentorIds] = useState<string[]>(() => {
    if (initialEvent?.mentor_ids && initialEvent.mentor_ids.length > 0) {
      return initialEvent.mentor_ids;
    }
    if (initialEvent?.mentor_id) return [initialEvent.mentor_id];
    if (initialEvent?.speaker_name) {
      const names = initialEvent.speaker_name
        .split(",")
        .map((n) => n.trim().toLowerCase())
        .filter(Boolean);
      const foundIds = names
        .map(
          (norm) =>
            mentors.find((m) => m.name.trim().toLowerCase() === norm)?.id,
        )
        .filter((id): id is string => Boolean(id));
      if (foundIds.length > 0) return foundIds;
    }
    return mentors[0]?.id ? [mentors[0].id] : [""];
  });
  const [learningPoints, setLearningPoints] = useState<string[]>(() => {
    const pts = initialEvent?.learning_points ?? [];
    return pts.length > 0 ? pts : [""];
  });
  const [audienceGuide, setAudienceGuide] = useState(
    initialEvent?.audience_guide ?? "",
  );
  const [preparationGuide, setPreparationGuide] = useState(
    initialEvent?.preparation_guide ?? "",
  );

  const selectedMentors = selectedMentorIds
    .map((id) => mentors.find((m) => m.id === id) ?? null)
    .filter((m): m is MentorRecord => m !== null);
  const mentorSelectOptions: Array<SelectOption<string>> = mentors.map((m) => ({
    value: m.id,
    label: m.name,
    description: `${m.role}${m.organization ? ` · ${m.organization}` : ""}`,
  }));
  const defaultGuideHints = getDefaultAudienceHint(category, format);

  function updateMentorRow(index: number, mentorId: string) {
    setSelectedMentorIds((prev) =>
      prev.map((id, i) => (i === index ? mentorId : id)),
    );
  }

  function addMentorRow() {
    const unused = mentors.find((m) => !selectedMentorIds.includes(m.id));
    setSelectedMentorIds((prev) => [...prev, unused?.id ?? mentors[0]?.id ?? ""]);
  }

  function removeMentorRow(index: number) {
    setSelectedMentorIds((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [mentors[0]?.id ?? ""];
    });
  }

  function updateLearningPoint(idx: number, val: string) {
    setLearningPoints((prev) => prev.map((p, i) => (i === idx ? val : p)));
  }

  function addLearningPoint() {
    setLearningPoints((prev) => [...prev, ""]);
  }

  function removeLearningPoint(idx: number) {
    setLearningPoints((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length > 0 ? next : [""];
    });
  }

  // Format-specific
  const [meetingPlatform, setMeetingPlatform] = useState(
    initialEvent?.meeting_platform ?? "Zoom Meeting",
  );
  const [meetingUrl, setMeetingUrl] = useState(initialEvent?.meeting_url ?? "");
  const [meetingPasscode, setMeetingPasscode] = useState(
    initialEvent?.meeting_passcode ?? "",
  );
  const [venueName, setVenueName] = useState(initialEvent?.venue_name ?? "");
  const [venueCity, setVenueCity] = useState(initialEvent?.venue_city ?? "");
  const [venueAddress, setVenueAddress] = useState(
    initialEvent?.venue_address ?? "",
  );
  const [mapsUrl, setMapsUrl] = useState(initialEvent?.maps_url ?? "");

  // Tiers
  const [tiers, setTiers] = useState<TierDraft[]>(() => {
    if (initialEvent?.tiers && initialEvent.tiers.length > 0) {
      return initialEvent.tiers.map((t) => ({
        id: t.id,
        name: t.name,
        price: t.price,
        priceInput: formatThousandsId(t.price),
        originalPrice: t.original_price ?? null,
        originalPriceInput: t.original_price
          ? formatThousandsId(t.original_price)
          : "",
        quota: t.quota,
        quotaInput: String(t.quota),
        benefitsText: (t.benefits ?? []).join("\n"),
        includes_materials: t.includes_materials,
        includes_recording: t.includes_recording,
        is_popular: t.is_popular,
      }));
    }
    return [
      {
        name: "Reguler",
        price: 79000,
        priceInput: formatThousandsId(79000),
        originalPrice: 129000,
        originalPriceInput: formatThousandsId(129000),
        quota: 100,
        quotaInput: "100",
        benefitsText:
          "Akses sesi live interaktif\nMateri PDF lengkap\nRekaman video sesi\nSertifikat partisipasi digital",
        includes_materials: true,
        includes_recording: true,
        is_popular: false,
      },
    ];
  });

  // Practice Prompts
  const [prompts, setPrompts] = useState<EventPromptItem[]>(
    () => initialEvent?.prompts ?? [],
  );
  const [customBenefitByTier, setCustomBenefitByTier] = useState<
    Record<number, string>
  >({});
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [savedEventId, setSavedEventId] = useState<string | null>(
    initialEvent?.id ?? null,
  );
  const saveDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = saveDialogRef.current;
    if (!dialog) return;
    if (saveModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!saveModalOpen && dialog.open) {
      dialog.close();
    }
  }, [saveModalOpen]);

  function getTierBenefitsList(benefitsText: string): string[] {
    return benefitsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
  }

  function toggleTierBenefit(tierIdx: number, benefitLabel: string) {
    setTiers((prev) =>
      prev.map((item, i) => {
        if (i !== tierIdx) return item;
        const current = getTierBenefitsList(item.benefitsText);
        const exists = current.includes(benefitLabel);
        const next = exists
          ? current.filter((b) => b !== benefitLabel)
          : [...current, benefitLabel];
        const lower = benefitLabel.toLowerCase();
        return {
          ...item,
          benefitsText: next.join("\n"),
          includes_materials: lower.includes("materi pdf")
            ? !exists
            : item.includes_materials,
          includes_recording: lower.includes("rekaman")
            ? !exists
            : item.includes_recording,
        };
      }),
    );
  }

  function addCustomTierBenefit(tierIdx: number) {
    const raw = (customBenefitByTier[tierIdx] ?? "").trim();
    if (!raw) return;
    setTiers((prev) =>
      prev.map((item, i) => {
        if (i !== tierIdx) return item;
        const current = getTierBenefitsList(item.benefitsText);
        if (current.includes(raw)) return item;
        return { ...item, benefitsText: [...current, raw].join("\n") };
      }),
    );
    setCustomBenefitByTier((prev) => ({ ...prev, [tierIdx]: "" }));
  }

  function removeTierBenefit(tierIdx: number, benefitLabel: string) {
    setTiers((prev) =>
      prev.map((item, i) => {
        if (i !== tierIdx) return item;
        const next = getTierBenefitsList(item.benefitsText).filter(
          (b) => b !== benefitLabel,
        );
        return { ...item, benefitsText: next.join("\n") };
      }),
    );
  }

  function addPrompt() {
    setPrompts((prev) => [
      ...prev,
      {
        id: `prompt-${Date.now()}-${prev.length + 1}`,
        title: "",
        prompt: "",
        notes: "",
      },
    ]);
  }

  function updatePrompt(index: number, patch: Partial<EventPromptItem>) {
    setPrompts((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  }

  function removePrompt(index: number) {
    setPrompts((prev) => prev.filter((_, i) => i !== index));
  }

  // Materials & Recordings (edit mode)
  const [recTitle, setRecTitle] = useState("");
  const [recUrl, setRecUrl] = useState("");
  const [recDuration, setRecDuration] = useState("");
  const [matTitle, setMatTitle] = useState("");
  const [matDesc, setMatDesc] = useState("");
  const [matFileName, setMatFileName] = useState<string | null>(null);

  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [assetError, setAssetError] = useState<string | null>(null);
  const [assetMessage, setAssetMessage] = useState<string | null>(null);

  const [isSaving, startSave] = useTransition();
  const [isCompleting, startComplete] = useTransition();
  const [isAssetBusy, startAsset] = useTransition();

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (mode === "create") {
      setSlug(slugify(nextTitle));
    }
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
      body.append("slug", slug || slugify(title) || "event");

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

    // Check aspect ratio: if not close to 16:9, open interactive crop modal first
    try {
      const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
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
      });

      const aspectDiff = Math.abs(dims.w / dims.h - 16 / 9);
      if (aspectDiff > 0.04) {
        setPendingCropFile(file);
        return;
      }
    } catch {
      // fallback directly to compress & upload if dimension probe fails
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

  function updateTier(idx: number, patch: Partial<TierDraft>) {
    setTiers((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    );
  }

  function addTier() {
    setTiers((prev) => [
      ...prev,
      {
        name: `Paket ${prev.length + 1}`,
        price: 149000,
        priceInput: formatThousandsId(149000),
        originalPrice: 229000,
        originalPriceInput: formatThousandsId(229000),
        quota: 50,
        quotaInput: "50",
        benefitsText: "Semua manfaat paket Reguler\nAkses rekaman penuh",
        includes_materials: true,
        includes_recording: true,
      },
    ]);
  }

  function removeTier(idx: number) {
    setTiers((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSaveSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaveError(null);
    setSaveMessage(null);

    startSave(async () => {
      const res = await saveEventAction({
        id: initialEvent?.id,
        title,
        slug: slug || slugify(title),
        subtitle,
        description,
        category,
        format,
        status,
        banner_url: bannerUrl,
        start_at: startAt,
        end_at: endAt,
        mentor_id: selectedMentors[0]?.id ?? "",
        mentor_ids: Array.from(new Set(selectedMentors.map((m) => m.id))),
        speaker_name:
          selectedMentors.length > 0
            ? selectedMentors.map((m) => m.name).join(", ")
            : (initialEvent?.speaker_name ?? ""),
        speaker_role:
          selectedMentors[0]?.role ?? initialEvent?.speaker_role ?? "",
        speaker_avatar_url:
          selectedMentors[0]?.avatar_url ??
          initialEvent?.speaker_avatar_url ??
          "",
        audience_guide: audienceGuide,
        preparation_guide: preparationGuide,
        learning_points: learningPoints
          .map((l) => l.trim())
          .filter(Boolean),
        meeting_platform: meetingPlatform,
        meeting_url: meetingUrl,
        meeting_passcode: meetingPasscode,
        venue_name: venueName,
        venue_city: venueCity,
        venue_address: venueAddress,
        maps_url: mapsUrl,
        tiers: tiers.map((t) => {
          const benefitsList = t.benefitsText
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
          const includesMaterials = benefitsList.some((b) =>
            /materi|pdf|slide/i.test(b),
          );
          const includesRecording = benefitsList.some((b) =>
            /rekaman|recording/i.test(b),
          );
          const promoPrice = parseThousandsId(t.priceInput);
          const origParsed = t.originalPriceInput.trim()
            ? parseThousandsId(t.originalPriceInput)
            : null;
          return {
            id: t.id,
            name: t.name,
            price: promoPrice,
            original_price:
              origParsed && origParsed > promoPrice ? origParsed : null,
            quota: Math.max(1, parseThousandsId(t.quotaInput) || t.quota || 1),
            benefits: benefitsList,
            includes_materials: includesMaterials,
            includes_recording: includesRecording,
            is_popular: Boolean(t.is_popular),
          };
        }),
        prompts: prompts
          .map((p) => ({
            id: p.id,
            title: p.title.trim(),
            prompt: p.prompt.trim(),
            notes: p.notes?.trim() || undefined,
          }))
          .filter((p) => p.title && p.prompt),
      });

      if (res.error) {
        setSaveError(res.error);
        return;
      }

      if (res.eventId) {
        setSavedEventId(res.eventId);
      }
      setSaveMessage(
        mode === "create"
          ? "Event baru berhasil dibuat."
          : "Perubahan event berhasil disimpan.",
      );
      setSaveModalOpen(true);
      router.refresh();
    });
  }

  function handleMarkCompleted() {
    if (!initialEvent?.id || isCompleting) return;
    setSaveError(null);
    setSaveMessage(null);

    startComplete(async () => {
      const res = await completeEventAction(initialEvent.id);
      if (res.error) {
        setSaveError(res.error);
        return;
      }
      setStatus("completed");
      setSaveMessage(
        `Event ditandai selesai. ${res.issuedCount ?? 0} sertifikat partisipasi baru diterbitkan otomatis untuk peserta terkonfirmasi.`,
      );
      router.refresh();
    });
  }

  function handleAddRecording(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!initialEvent?.id || isAssetBusy) return;
    setAssetError(null);
    setAssetMessage(null);

    startAsset(async () => {
      const res = await addEventRecordingAction({
        eventId: initialEvent.id,
        title: recTitle,
        rawUrl: recUrl,
        durationLabel: recDuration,
      });
      if (res.error) {
        setAssetError(res.error);
        return;
      }
      setRecTitle("");
      setRecUrl("");
      setRecDuration("");
      setAssetMessage("Rekaman video embed berhasil ditambahkan.");
      router.refresh();
    });
  }

  function handleDeleteRecording(recId: string) {
    if (!initialEvent?.id || isAssetBusy) return;
    startAsset(async () => {
      await deleteEventRecordingAction(initialEvent.id, recId);
      router.refresh();
    });
  }

  function handleAddMaterial(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!initialEvent?.id || isAssetBusy) return;
    setAssetError(null);
    setAssetMessage(null);
    const formData = new FormData(e.currentTarget);
    formData.set("eventId", initialEvent.id);

    startAsset(async () => {
      const res = await addEventMaterialAction(formData);
      if (res.error) {
        setAssetError(res.error);
        return;
      }
      setMatTitle("");
      setMatDesc("");
      setMatFileName(null);
      setAssetMessage("Materi PDF berhasil ditambahkan.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cerulean-deep hover:text-charcoal-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke daftar event</span>
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            {mode === "create" ? "Buat event baru" : initialEvent?.title}
          </h1>
        </div>

        {mode === "edit" && initialEvent ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/admin/events/${initialEvent.id}/participants`}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#dce1e7] bg-pure-white px-4 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Lihat peserta ({confirmedCount})</span>
            </Link>
            <button
              type="button"
              disabled={isCompleting || status === "completed"}
              onClick={handleMarkCompleted}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                status === "completed"
                  ? "bg-[#e7f4fa] text-cerulean-deep"
                  : "bg-status-success text-pure-white hover:bg-[#165c38]"
              }`}
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>
                {status === "completed"
                  ? "Event selesai · Sertifikat aktif"
                  : isCompleting
                    ? "Menerbitkan sertifikat..."
                    : `Tandai selesai & terbitkan sertifikat (${confirmedCount})`}
              </span>
            </button>
          </div>
        ) : null}
      </div>

      {saveError ? (
        <p
          role="alert"
          className="rounded-md bg-status-danger-bg px-4 py-3 text-sm text-status-danger"
        >
          {saveError}
        </p>
      ) : null}

      {saveMessage ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-md bg-status-success-bg px-4 py-3 text-sm font-medium text-status-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{saveMessage}</span>
        </p>
      ) : null}

      {/* Main Event Form */}
      <form onSubmit={handleSaveSubmit} className="space-y-6">
        <section className="rounded-lg border border-[#e6e3db] bg-pure-white p-6">
          <h2 className="text-base font-semibold text-charcoal-ink">
            Informasi utama event
          </h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {/* Poster Upload with Client-Side WebP Compression */}
            <div className="sm:col-span-2">
              <span className="block text-sm font-medium text-charcoal-ink">
                Poster event (rasio 16:9 · otomatis dikompresi ke WebP)
              </span>
              <div className="mt-2 flex flex-col gap-4 rounded-xl border border-[#e6e3db] bg-warm-alabaster/55 p-4 sm:flex-row sm:items-center">
                <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-lg border border-[#e3e0d8] bg-pure-white sm:w-52">
                  <Image
                    src={
                      bannerUrl ||
                      getEventBannerUrl({
                        banner_url: null,
                        format,
                        category,
                      })
                    }
                    alt="Pratinjau poster event"
                    fill
                    sizes="208px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label
                      htmlFor="ev-poster-upload"
                      className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-[#dce1e7] bg-pure-white px-4 py-2 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep ${
                        posterUploading ? "pointer-events-none opacity-60" : ""
                      }`}
                    >
                      <ImagePlus className="h-4 w-4 text-cerulean-deep" aria-hidden="true" />
                      <span>
                        {posterUploading
                          ? "Mengompresi & mengunggah..."
                          : bannerUrl
                            ? "Ganti poster"
                            : "Upload poster"}
                      </span>
                    </label>
                    <input
                      id="ev-poster-upload"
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
                          setPosterError(null);
                        }}
                        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-slate-body transition-colors hover:bg-pure-white hover:text-status-danger"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pakai poster bawaan</span>
                      </button>
                    ) : null}
                  </div>

                  <p className="text-xs leading-relaxed text-slate-body">
                    {posterStats ? (
                      <span className="font-medium text-status-success">
                        {posterStats}
                      </span>
                    ) : bannerUrl ? (
                      <span>
                        Poster kustom aktif. Simpan event untuk menerapkan perubahan.
                      </span>
                    ) : (
                      <span>
                        Pilih gambar JPG, PNG, atau WebP. Jika rasio gambar belum 16:9, editor crop otomatis terbuka agar poster rapi sebelum diubah ke WebP.
                      </span>
                    )}
                  </p>

                  {posterError ? (
                    <p role="alert" className="text-xs font-medium text-status-danger">
                      {posterError}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="ev-title"
                className="block text-sm font-medium text-charcoal-ink"
              >
                Judul event *
              </label>
              <input
                id="ev-title"
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Contoh: Workshop AI Automation untuk Tim Operasional"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            </div>

            <div>
              <label
                htmlFor="ev-slug"
                className="block text-sm font-medium text-charcoal-ink"
              >
                Slug URL *
              </label>
              <input
                id="ev-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="workshop-ai-automation"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            </div>

            <CustomSelect
              id="ev-status"
              label="Status publikasi"
              value={status}
              options={STATUS_OPTIONS}
              onChange={setStatus}
            />

            <CustomSelect
              id="ev-category"
              label="Kategori program"
              value={category}
              options={CATEGORY_OPTIONS}
              onChange={setCategory}
            />

            <CustomSelect
              id="ev-format"
              label="Format pelaksanaan"
              value={format}
              options={FORMAT_OPTIONS}
              onChange={setFormat}
            />

            <CustomDateTimeInput
              id="ev-start"
              label="Jadwal mulai (WIB)"
              value={startAt}
              onChange={setStartAt}
            />

            <CustomDateTimeInput
              id="ev-end"
              label="Jadwal selesai (WIB)"
              value={endAt}
              onChange={setEndAt}
            />

            <div className="sm:col-span-2">
              <label
                htmlFor="ev-subtitle"
                className="block text-sm font-medium text-charcoal-ink"
              >
                Subjudul singkat
              </label>
              <input
                id="ev-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Ringkasan 1 kalimat manfaat utama event"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="ev-desc"
                className="block text-sm font-medium text-charcoal-ink"
              >
                Deskripsi lengkap *
              </label>
              <textarea
                id="ev-desc"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white p-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="block text-sm font-medium text-charcoal-ink">
                  Apa yang akan dipelajari
                </span>
                <button
                  type="button"
                  onClick={addLearningPoint}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-3 py-1 text-xs font-semibold text-cerulean-deep transition-colors hover:border-cerulean-sky hover:bg-warm-alabaster"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tambah poin</span>
                </button>
              </div>
              <div className="mt-2 space-y-2.5">
                {learningPoints.map((point, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 shrink-0 text-center tabular-nums text-xs font-semibold text-slate-body">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={point}
                      onChange={(e) => updateLearningPoint(idx, e.target.value)}
                      placeholder={`Poin pembelajaran ${idx + 1}, misal: Kerangka menyusun prompt efektif`}
                      className="h-10 flex-1 rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
                    />
                    {learningPoints.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeLearningPoint(idx)}
                        aria-label={`Hapus poin ${idx + 1}`}
                        className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-[#e3e0d8] text-slate-body transition-colors hover:border-status-danger/45 hover:text-status-danger"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            {/* Multi-Mentor Picker + Reliable Redirect to Add New Mentor */}
            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="block text-sm font-medium text-charcoal-ink">
                  Mentor event (bisa lebih dari 1 mentor)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={addMentorRow}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-3 text-xs font-semibold text-cerulean-deep transition-colors hover:border-cerulean-sky hover:bg-warm-alabaster"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tambah mentor lain</span>
                  </button>
                  <a
                    href={`/admin/mentors?new=1&returnTo=${encodeURIComponent(
                      mode === "edit" && initialEvent
                        ? `/admin/events/${initialEvent.id}`
                        : "/admin/events/new",
                    )}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-soft-mist px-3.5 text-xs font-semibold text-cerulean-deep transition-colors hover:bg-cerulean-sky/40"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tambah mentor baru</span>
                  </a>
                </div>
              </div>

              <div className="mt-2.5 space-y-2.5">
                {selectedMentorIds.map((mentorId, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                      <CustomSelect
                        id={`ev-mentor-select-${idx}`}
                        value={mentorId}
                        options={mentorSelectOptions}
                        onChange={(val) => updateMentorRow(idx, val)}
                        placeholder={`Pilih mentor ${idx + 1}`}
                      />
                    </div>
                    {selectedMentorIds.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeMentorRow(idx)}
                        aria-label={`Hapus mentor ${idx + 1}`}
                        className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border border-[#e3e0d8] text-slate-body transition-colors hover:border-status-danger/45 hover:text-status-danger"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            {/* Optional Audience & Preparation Guide (defaults preserved when blank) */}
            <div>
              <label
                htmlFor="ev-audience-guide"
                className="block text-sm font-medium text-charcoal-ink"
              >
                Cocok untuk siapa (opsional)
              </label>
              <input
                id="ev-audience-guide"
                type="text"
                value={audienceGuide}
                onChange={(e) => setAudienceGuide(e.target.value)}
                placeholder={`Default: ${defaultGuideHints.audience}`}
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
              <p className="mt-1 text-[11px] text-slate-body">
                Kosongkan untuk memakai teks bawaan otomatis.
              </p>
            </div>

            <div>
              <label
                htmlFor="ev-prep-guide"
                className="block text-sm font-medium text-charcoal-ink"
              >
                Yang perlu disiapkan (opsional)
              </label>
              <input
                id="ev-prep-guide"
                type="text"
                value={preparationGuide}
                onChange={(e) => setPreparationGuide(e.target.value)}
                placeholder={`Default: ${defaultGuideHints.prep}`}
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
              <p className="mt-1 text-[11px] text-slate-body">
                Kosongkan untuk memakai teks bawaan otomatis.
              </p>
            </div>
          </div>

          {/* Conditional Online vs Offline Block */}
          <div className="mt-6 border-t border-whisper-border pt-6">
            <h3 className="text-sm font-semibold text-charcoal-ink">
              {format === "online"
                ? "Detail akses ruang online"
                : "Detail lokasi tatap muka"}
            </h3>

            {format === "online" ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="ev-platform"
                    className="block text-xs font-medium text-slate-body"
                  >
                    Platform
                  </label>
                  <input
                    id="ev-platform"
                    type="text"
                    value={meetingPlatform}
                    onChange={(e) => setMeetingPlatform(e.target.value)}
                    placeholder="Zoom Meeting"
                    className="mt-1 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ev-meeting-url"
                    className="block text-xs font-medium text-slate-body"
                  >
                    Link ruang meeting (hanya peserta lunas)
                  </label>
                  <input
                    id="ev-meeting-url"
                    type="url"
                    value={meetingUrl}
                    onChange={(e) => setMeetingUrl(e.target.value)}
                    placeholder="https://zoom.us/j/..."
                    className="mt-1 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ev-passcode"
                    className="block text-xs font-medium text-slate-body"
                  >
                    Passcode (opsional)
                  </label>
                  <input
                    id="ev-passcode"
                    type="text"
                    value={meetingPasscode}
                    onChange={(e) => setMeetingPasscode(e.target.value)}
                    placeholder="RUANGAI2026"
                    className="mt-1 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ev-venue-name"
                    className="block text-xs font-medium text-slate-body"
                  >
                    Nama venue
                  </label>
                  <input
                    id="ev-venue-name"
                    type="text"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    placeholder="CODEPOLITAN Space"
                    className="mt-1 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ev-venue-city"
                    className="block text-xs font-medium text-slate-body"
                  >
                    Kota
                  </label>
                  <input
                    id="ev-venue-city"
                    type="text"
                    value={venueCity}
                    onChange={(e) => setVenueCity(e.target.value)}
                    placeholder="Bandung"
                    className="mt-1 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ev-venue-address"
                    className="block text-xs font-medium text-slate-body"
                  >
                    Alamat lengkap
                  </label>
                  <input
                    id="ev-venue-address"
                    type="text"
                    value={venueAddress}
                    onChange={(e) => setVenueAddress(e.target.value)}
                    placeholder="Jl. Sangkuriang No.8, Padasuka, Kec. Cimahi Tengah, Kota Cimahi, Jawa Barat 40526"
                    className="mt-1 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ev-maps-url"
                    className="block text-xs font-medium text-slate-body"
                  >
                    Tautan Google Maps
                  </label>
                  <input
                    id="ev-maps-url"
                    type="url"
                    value={mapsUrl}
                    onChange={(e) => setMapsUrl(e.target.value)}
                    placeholder="https://maps.google.com/?q=..."
                    className="mt-1 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Ticket Tiers Section */}
        <section className="rounded-lg border border-[#e6e3db] bg-pure-white p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-charcoal-ink">
                Paket tiket & harga
              </h2>
              <p className="text-xs text-slate-body">
                Isi harga 0 untuk event gratis yang otomatis terkonfirmasi.
              </p>
            </div>
            <button
              type="button"
              onClick={addTier}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-[#dcdfe4] bg-pure-white px-3 py-1.5 text-xs font-semibold text-cerulean-deep hover:bg-warm-alabaster"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah paket</span>
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {tiers.map((tier, idx) => (
              <div
                key={tier.id ?? idx}
                className="rounded-md border border-[#e6e3db] bg-warm-alabaster/50 p-4"
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-body">
                      Nama paket
                    </label>
                    <input
                      type="text"
                      required
                      value={tier.name}
                      onChange={(e) => updateTier(idx, { name: e.target.value })}
                      className="mt-1 h-10 w-full rounded-[8px] border border-[#dcdfe4] bg-pure-white px-3 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-body">
                      Harga asli / dicoret (opsional)
                    </label>
                    <div className="relative mt-1">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-body">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={tier.originalPriceInput}
                        onFocus={(e) => {
                          if (tier.originalPriceInput === "0") {
                            e.currentTarget.select();
                          }
                        }}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, "");
                          if (!raw) {
                            updateTier(idx, {
                              originalPrice: null,
                              originalPriceInput: "",
                            });
                            return;
                          }
                          const num = parseThousandsId(raw);
                          updateTier(idx, {
                            originalPrice: num,
                            originalPriceInput: formatThousandsId(num),
                          });
                        }}
                        placeholder="129.000"
                        className="h-10 w-full rounded-[8px] border border-[#dcdfe4] bg-pure-white pl-9 pr-3 text-sm tabular-nums text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <label className="block text-xs font-medium text-slate-body">
                        Harga promo / jual (IDR)
                      </label>
                      {getTierDiscountPercent(
                        tier.price,
                        tier.originalPrice,
                      ) ? (
                        <span className="rounded-full bg-soft-apricot px-2 py-0.5 text-[10px] font-bold text-tangerine-deep">
                          Hemat{" "}
                          {getTierDiscountPercent(
                            tier.price,
                            tier.originalPrice,
                          )}
                          %
                        </span>
                      ) : null}
                    </div>
                    <div className="relative mt-1">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-body">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        value={tier.priceInput}
                        onFocus={(e) => {
                          if (tier.priceInput === "0") {
                            e.currentTarget.select();
                          }
                        }}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, "");
                          if (!raw) {
                            updateTier(idx, { price: 0, priceInput: "" });
                            return;
                          }
                          const num = parseThousandsId(raw);
                          updateTier(idx, {
                            price: num,
                            priceInput: formatThousandsId(num),
                          });
                        }}
                        onBlur={() => {
                          if (!tier.priceInput.trim()) {
                            updateTier(idx, { price: 0, priceInput: "0" });
                          }
                        }}
                        placeholder="0"
                        className="h-10 w-full rounded-[8px] border border-[#dcdfe4] bg-pure-white pl-9 pr-3 text-sm tabular-nums text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-body">
                      Kuota kursi
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={tier.quotaInput}
                      onFocus={(e) => {
                        if (tier.quotaInput === "0") {
                          e.currentTarget.select();
                        }
                      }}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, "");
                        if (!raw) {
                          updateTier(idx, { quota: 1, quotaInput: "" });
                          return;
                        }
                        const num = parseThousandsId(raw);
                        updateTier(idx, {
                          quota: num,
                          quotaInput: String(num),
                        });
                      }}
                      onBlur={() => {
                        const num = Math.max(1, parseThousandsId(tier.quotaInput));
                        updateTier(idx, { quota: num, quotaInput: String(num) });
                      }}
                      className="mt-1 h-10 w-full rounded-[8px] border border-[#dcdfe4] bg-pure-white px-3 text-sm tabular-nums text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                    />
                  </div>
                </div>

                {/* Custom & Preset Tier Benefits Picker */}
                <div className="mt-4 border-t border-[#e8e5dd] pt-3.5">
                  <p className="text-xs font-semibold text-charcoal-ink">
                    Benefit yang didapat di paket ini
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-body">
                    Klik pilihan populer di bawah atau ketik benefit custom sendiri.
                  </p>

                  {/* Preset Quick-Pick Chips */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {PRESET_TIER_BENEFITS.map((preset) => {
                      const active = getTierBenefitsList(
                        tier.benefitsText,
                      ).includes(preset);
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => toggleTierBenefit(idx, preset)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                            active
                              ? "border-cerulean-deep bg-[#e7f4fa] text-cerulean-deep"
                              : "border-[#dcdfe4] bg-pure-white text-slate-body hover:border-cerulean-sky hover:text-charcoal-ink"
                          }`}
                        >
                          <span>{active ? "✓" : "+"}</span>
                          <span>{preset}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Benefit Input */}
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={customBenefitByTier[idx] ?? ""}
                      onChange={(e) =>
                        setCustomBenefitByTier((prev) => ({
                          ...prev,
                          [idx]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomTierBenefit(idx);
                        }
                      }}
                      placeholder="Tambah benefit custom, misal: Konsultasi 1-on-1 bersama mentor"
                      className="h-9 flex-1 rounded-full border border-[#dcdfe4] bg-pure-white px-3.5 text-xs text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addCustomTierBenefit(idx)}
                      className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-full border border-[#dcdfe4] bg-pure-white px-4 text-xs font-semibold text-cerulean-deep transition-colors hover:bg-soft-mist/40"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tambah benefit</span>
                    </button>
                  </div>

                  {/* Active Benefits List */}
                  {getTierBenefitsList(tier.benefitsText).length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {getTierBenefitsList(tier.benefitsText).map((b) => (
                        <span
                          key={b}
                          className="inline-flex items-center gap-1.5 rounded-full bg-pure-white px-3 py-1 text-xs font-medium text-charcoal-ink ring-1 ring-[#e3e0d8]"
                        >
                          <span>{b}</span>
                          <button
                            type="button"
                            onClick={() => removeTierBenefit(idx, b)}
                            aria-label={`Hapus benefit ${b}`}
                            className="cursor-pointer text-slate-body hover:text-status-danger"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e8e5dd] pt-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-charcoal-ink">
                    <CustomCheckbox
                      tone="tangerine"
                      checked={Boolean((tier as { is_popular?: boolean }).is_popular)}
                      onChange={(checked) => {
                        setTiers((prev) =>
                          prev.map((item, i) => ({
                            ...item,
                            is_popular: i === idx ? checked : false,
                          })),
                        );
                      }}
                    />
                    <span className="text-tangerine-deep">
                      Tandai Paling Diminati
                    </span>
                  </label>

                  {tiers.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeTier(idx)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-status-danger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hapus paket</span>
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          {mode === "edit" ? (
            <div className="mt-6 border-t border-whisper-border pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-charcoal-ink">
                    Prompt Praktik Peserta
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-body">
                    Prompt di sini langsung tampil pada tab Prompt di ruang event peserta agar mudah disalin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addPrompt}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#dce1e7] bg-pure-white px-4 py-1.5 text-xs font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tambah prompt</span>
                </button>
              </div>

              {prompts.length > 0 ? (
                <div className="mt-4 space-y-4">
                  {prompts.map((item, idx) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#e6e3db] bg-warm-alabaster/40 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-cerulean-deep">
                          Prompt #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removePrompt(idx)}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-status-danger hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>

                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`prompt-title-${idx}`}
                            className="block text-xs font-medium text-slate-body"
                          >
                            Judul prompt
                          </label>
                          <input
                            id={`prompt-title-${idx}`}
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              updatePrompt(idx, { title: e.target.value })
                            }
                            placeholder="Contoh: Prompt Riset Pasar UMKM"
                            className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`prompt-notes-${idx}`}
                            className="block text-xs font-medium text-slate-body"
                          >
                            Catatan singkat (opsional)
                          </label>
                          <input
                            id={`prompt-notes-${idx}`}
                            type="text"
                            value={item.notes ?? ""}
                            onChange={(e) =>
                              updatePrompt(idx, { notes: e.target.value })
                            }
                            placeholder="Contoh: Ganti teks dalam kurung sesuai produkmu"
                            className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="mt-3">
                        <label
                          htmlFor={`prompt-body-${idx}`}
                          className="block text-xs font-medium text-slate-body"
                        >
                          Isi prompt siap salin
                        </label>
                        <textarea
                          id={`prompt-body-${idx}`}
                          rows={4}
                          value={item.prompt}
                          onChange={(e) =>
                            updatePrompt(idx, { prompt: e.target.value })
                          }
                          placeholder="Tuliskan prompt lengkap yang dapat langsung dicopy peserta..."
                          className="mt-1 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white p-3 font-mono text-xs leading-relaxed text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-lg border border-dashed border-[#dcdad2] px-4 py-3 text-xs text-slate-body">
                  Belum ada prompt ditambahkan. Klik Tambah prompt jika ingin membagikan template prompt ke peserta.
                </p>
              )}
            </div>
          ) : (
            <p className="mt-5 rounded-xl border border-[#cde1ec] bg-[#eef7fb] px-4 py-3 text-xs text-cerulean-deep">
              Prompt praktik dan materi PDF dapat ditambahkan setelah event disimpan. Rekaman sesi otomatis terbuka untuk diisi saat event sudah selesai.
            </p>
          )}

          <div className="mt-6 flex items-center gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-11 items-center justify-center rounded-full bg-cerulean-deep px-6 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink disabled:opacity-70"
            >
              {isSaving
                ? "Menyimpan..."
                : mode === "create"
                  ? "Simpan & buat event"
                  : "Simpan perubahan event"}
            </button>
          </div>
        </section>
      </form>

      {/* Materials PDF & Embedded Video Recordings Manager (Edit Mode) */}
      {mode === "edit" && initialEvent ? (
        <div className="space-y-5">
          {status === "completed" &&
          (initialRecordings.length === 0 ||
            initialMaterials.length === 0 ||
            prompts.length === 0) ? (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-status-warning/35 bg-status-warning-bg px-5 py-4 text-sm text-charcoal-ink"
            >
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-status-warning"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">Event sudah selesai</p>
                <p className="mt-0.5 text-xs text-slate-body">
                  Silakan isi rekaman sesi dan materi lain yang belum masuk seperti prompt praktik atau materi PDF agar peserta bisa langsung mengaksesnya di dashboard.
                </p>
              </div>
            </div>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-2">
          {/* PDF Materials Manager */}
          <section className="rounded-lg border border-[#e6e3db] bg-pure-white p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-charcoal-ink">
              <FileText className="h-4 w-4 text-tangerine-deep" aria-hidden="true" />
              <span>Materi PDF peserta ({initialMaterials.length})</span>
            </h2>

            {initialMaterials.length > 0 ? (
              <ul className="mt-4 divide-y divide-whisper-border border-y border-whisper-border">
                {initialMaterials.map((mat) => (
                  <li key={mat.id} className="py-3 text-sm">
                    <p className="font-medium text-charcoal-ink">{mat.title}</p>
                    {mat.description ? (
                      <p className="text-xs text-slate-body">{mat.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}

            <form onSubmit={handleAddMaterial} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="mat-title"
                  className="block text-xs font-medium text-slate-body"
                >
                  Judul dokumen PDF *
                </label>
                <input
                  id="mat-title"
                  name="title"
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="Slide Presentasi & Prompt Kit"
                  className="mt-1 h-10 w-full rounded-[8px] border border-[#dcdfe4] bg-pure-white px-3 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="mat-desc"
                  className="block text-xs font-medium text-slate-body"
                >
                  Keterangan singkat
                </label>
                <input
                  id="mat-desc"
                  name="description"
                  type="text"
                  value={matDesc}
                  onChange={(e) => setMatDesc(e.target.value)}
                  placeholder="Opsional"
                  className="mt-1 h-10 w-full rounded-[8px] border border-[#dcdfe4] bg-pure-white px-3 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                />
              </div>
              <div>
                <span className="block text-xs font-medium text-slate-body">
                  File PDF (bucket privat Supabase)
                </span>
                <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                  <label
                    htmlFor="mat-file"
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#dce6ec] bg-soft-mist/60 px-4 text-xs font-semibold text-cerulean-deep transition-colors hover:bg-soft-mist"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pilih file PDF</span>
                    <input
                      id="mat-file"
                      name="file"
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        setMatFileName(file ? file.name : null);
                      }}
                      className="sr-only"
                    />
                  </label>
                  <span className="max-w-[220px] truncate text-xs text-slate-body">
                    {matFileName ?? "Belum ada file dipilih"}
                  </span>
                </div>
              </div>
              <button
                type="submit"
                disabled={isAssetBusy}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-cerulean-deep px-5 text-xs font-semibold text-pure-white transition-colors hover:bg-charcoal-ink disabled:opacity-70"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah materi PDF</span>
              </button>
            </form>
          </section>

          {/* Video Recordings Embed Manager */}
          <section className="rounded-lg border border-[#e6e3db] bg-pure-white p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-charcoal-ink">
              <PlayCircle className="h-4 w-4 text-cerulean-deep" aria-hidden="true" />
              <span>Rekaman video embed ({initialRecordings.length})</span>
            </h2>
            <p className="mt-1 text-xs text-slate-body">
              Tempel tautan YouTube, Bunny Stream, atau Vimeo untuk disematkan otomatis di ruang peserta.
            </p>

            {initialRecordings.length > 0 ? (
              <ul className="mt-4 divide-y divide-whisper-border border-y border-whisper-border">
                {initialRecordings.map((rec) => (
                  <li
                    key={rec.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-charcoal-ink">
                        {rec.title}
                      </p>
                      <p className="truncate text-xs text-slate-body">
                        {rec.provider.toUpperCase()} · {rec.embed_url}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteRecording(rec.id)}
                      aria-label={`Hapus rekaman ${rec.title}`}
                      className="text-slate-body hover:text-status-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {status !== "completed" && initialEvent.status !== "completed" ? (
              <div className="mt-4 rounded-xl border border-[#e6e3db] bg-warm-alabaster/70 p-4 text-xs leading-relaxed text-slate-body">
                <p className="flex items-center gap-2 font-semibold text-charcoal-ink">
                  <Lock className="h-4 w-4 text-cerulean-deep" aria-hidden="true" />
                  <span>Menunggu event selesai</span>
                </p>
                <p className="mt-1">
                  Rekaman sesi hanya bisa ditambahkan setelah jadwal event lewat dan status otomatis berubah menjadi Selesai, atau setelah ditandai selesai.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAddRecording} className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="rec-title"
                    className="block text-xs font-medium text-slate-body"
                  >
                    Judul rekaman *
                  </label>
                  <input
                    id="rec-title"
                    type="text"
                    required
                    value={recTitle}
                    onChange={(e) => setRecTitle(e.target.value)}
                    placeholder="Sesi Utama — Full Recording"
                    className="mt-1 h-10 w-full rounded-[8px] border border-[#dcdfe4] bg-pure-white px-3 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="rec-url"
                      className="block text-xs font-medium text-slate-body"
                    >
                      Link YouTube / Bunny / Vimeo *
                    </label>
                    <input
                      id="rec-url"
                      type="url"
                      required
                      value={recUrl}
                      onChange={(e) => setRecUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="mt-1 h-10 w-full rounded-[8px] border border-[#dcdfe4] bg-pure-white px-3 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rec-dur"
                      className="block text-xs font-medium text-slate-body"
                    >
                      Durasi
                    </label>
                    <input
                      id="rec-dur"
                      type="text"
                      value={recDuration}
                      onChange={(e) => setRecDuration(e.target.value)}
                      placeholder="01:30:00"
                      className="mt-1 h-10 w-full rounded-[8px] border border-[#dcdfe4] bg-pure-white px-3 text-sm tabular-nums text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
                    />
                  </div>
                </div>

                {assetError ? (
                  <p role="alert" className="text-xs text-status-danger">
                    {assetError}
                  </p>
                ) : null}
                {assetMessage ? (
                  <p role="status" className="text-xs font-medium text-status-success">
                    {assetMessage}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={isAssetBusy}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-cerulean-deep px-5 text-xs font-semibold text-pure-white hover:bg-charcoal-ink disabled:opacity-70"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Simpan tautan rekaman</span>
                </button>
              </form>
            )}
          </section>
          </div>
        </div>
      ) : null}

      {/* Sweet Event Saved Confirmation Dialog */}
      <dialog
        ref={saveDialogRef}
        aria-labelledby="event-saved-modal-title"
        onCancel={(e) => {
          e.preventDefault();
          setSaveModalOpen(false);
        }}
        onClick={(e) => {
          if (e.target === saveDialogRef.current) {
            setSaveModalOpen(false);
          }
        }}
        className="ruangai-modal m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-[24px] border border-[#e8e5dd] bg-pure-white p-0 text-charcoal-ink shadow-[0_24px_70px_rgba(34,44,52,0.22)]"
      >
        <div className="relative px-7 pb-7 pt-8 text-center">
          <button
            type="button"
            onClick={() => setSaveModalOpen(false)}
            aria-label="Tutup notifikasi"
            className="absolute right-5 top-5 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e3e7ec] bg-pure-white text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-status-success-bg text-status-success">
            <CheckCircle2 className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
          </div>

          <h2
            id="event-saved-modal-title"
            className="mt-4 text-xl font-bold tracking-tight text-charcoal-ink"
          >
            {mode === "create"
              ? "Event berhasil dibuat!"
              : "Event berhasil tersimpan!"}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-body">
            {mode === "create"
              ? `Event "${title}" sudah tersimpan rapi. Sekarang kamu bisa menambahkan materi PDF dan prompt praktik untuk peserta.`
              : `Seluruh perubahan pada "${title}" sudah diperbarui dan tersimpan.`}
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/admin/events"
              onClick={() => setSaveModalOpen(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
            >
              Ke daftar event
            </Link>
            {mode === "create" && savedEventId ? (
              <button
                type="button"
                onClick={() => {
                  setSaveModalOpen(false);
                  router.push(`/admin/events/${savedEventId}`);
                }}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-vibrant-tangerine px-6 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
              >
                Isi materi &amp; prompt
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-cerulean-deep px-6 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
              >
                Lanjut kelola
              </button>
            )}
          </div>
        </div>
      </dialog>

      {/* Interactive 16:9 Poster Crop Modal */}
      <PosterCropModal
        file={pendingCropFile}
        onCancel={() => setPendingCropFile(null)}
        onConfirm={(blob, fileName, width, height) => {
          const originalBytes = pendingCropFile?.size ?? blob.size;
          setPendingCropFile(null);
          void uploadPosterBlob(blob, fileName, originalBytes, width, height);
        }}
      />
    </div>
  );
}
