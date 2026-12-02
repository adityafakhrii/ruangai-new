import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { readDemoProfile, DEMO_USER_ID } from "@/lib/demo-store";

export const DEFAULT_AI_UPDATE_YOUTUBE_URL =
  "https://www.youtube.com/@codepolitan";

export type AiUpdateStatus = "published" | "completed" | "archived";

export interface AiUpdateRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  banner_url: string | null;
  start_at: string;
  end_at: string;
  youtube_url: string;
  status: AiUpdateStatus;
  base_registered_count: number;
  created_at: string;
}

export interface AiUpdateRegistrationRecord {
  id: string;
  ai_update_id: string;
  user_id: string;
  participant_name: string;
  participant_email: string;
  participant_whatsapp: string;
  registered_at: string;
}

export interface AiUpdateWithStats extends AiUpdateRecord {
  registeredCount: number;
  registrants: AiUpdateRegistrationRecord[];
}

export const AI_UPDATES_COOKIE = "ruangai_mvp_ai_updates";
export const AI_UPDATE_REGS_COOKIE = "ruangai_mvp_ai_regs";
const AI_UPDATE_STORE_FILE = path.join(
  os.tmpdir(),
  "ruangai-demo-ai-updates-store.json",
);

const SAMPLE_AI_UPDATES: AiUpdateRecord[] = [
  {
    id: "aiu-2026-12-09",
    slug: "ai-update-01-berita-tools-dan-tren-pekan-ini",
    title: "AI Update #01: Berita, Tools, dan Tren AI Pekan Ini",
    description:
      "Siaran langsung mingguan gratis di YouTube Live untuk membahas rilis AI terbaru, perbandingan tools produktivitas, dan tanya jawab bersama praktisi RuangAI.",
    banner_url: "/images/events/poster-ai-update.jpg",
    start_at: "2026-12-09T12:00:00.000Z",
    end_at: "2026-12-09T13:30:00.000Z",
    youtube_url: DEFAULT_AI_UPDATE_YOUTUBE_URL,
    status: "published",
    base_registered_count: 214,
    created_at: "2026-11-25T09:00:00.000Z",
  },
  {
    id: "aiu-2026-12-16",
    slug: "ai-update-02-bedah-rilis-model-dan-workflow",
    title: "AI Update #02: Bedah Rilis Model AI & Demo Tools Baru",
    description:
      "Edisi mingguan gratis di YouTube Live mengulas fitur AI terbaru, agent workflow, dan eksperimen langsung untuk membantu kerja harian.",
    banner_url: "/images/events/poster-ai-update.jpg",
    start_at: "2026-12-16T12:00:00.000Z",
    end_at: "2026-12-16T13:30:00.000Z",
    youtube_url: DEFAULT_AI_UPDATE_YOUTUBE_URL,
    status: "published",
    base_registered_count: 162,
    created_at: "2026-11-28T09:00:00.000Z",
  },
  {
    id: "aiu-2026-11-25",
    slug: "ai-update-edisi-khusus-tools-riset-otomatis",
    title: "AI Update Spesial: Tools Riset & Ringkas Dokumen Cepat",
    description:
      "Rekaman siaran YouTube Live yang membedah tools AI terbaik untuk membaca dokumen panjang, menyusun ringkasan, dan merapikan catatan tim.",
    banner_url: "/images/events/poster-webinar-online.jpg",
    start_at: "2026-11-25T12:00:00.000Z",
    end_at: "2026-11-25T13:30:00.000Z",
    youtube_url: DEFAULT_AI_UPDATE_YOUTUBE_URL,
    status: "completed",
    base_registered_count: 328,
    created_at: "2026-11-18T09:00:00.000Z",
  },
  {
    id: "aiu-2026-11-18",
    slug: "ai-update-otomasi-konten-dan-marketing",
    title: "AI Update: Cara Cerdas Bikin Konten & Riset Pasar dengan AI",
    description:
      "Tonton ulang sesi praktik bersama tim CODEPOLITAN membahas alur kerja ide konten, riset tren, dan eksekusi desain dengan AI.",
    banner_url: "/images/events/poster-ai-update.jpg",
    start_at: "2026-11-18T12:00:00.000Z",
    end_at: "2026-11-18T13:30:00.000Z",
    youtube_url: DEFAULT_AI_UPDATE_YOUTUBE_URL,
    status: "completed",
    base_registered_count: 412,
    created_at: "2026-11-10T09:00:00.000Z",
  },
];

const BASELINE_AI_REGISTRANTS: AiUpdateRegistrationRecord[] = [
  {
    id: "aiu-reg-base-1",
    ai_update_id: "aiu-2026-12-09",
    user_id: "base-user-1",
    participant_name: "Rina Wulandari",
    participant_email: "rina.wulandari@example.com",
    participant_whatsapp: "081234510011",
    registered_at: "2026-11-29T08:15:00.000Z",
  },
  {
    id: "aiu-reg-base-2",
    ai_update_id: "aiu-2026-12-09",
    user_id: "base-user-2",
    participant_name: "Bagas Pradipta",
    participant_email: "bagas.pradipta@example.com",
    participant_whatsapp: "081322114455",
    registered_at: "2026-11-30T10:30:00.000Z",
  },
  {
    id: "aiu-reg-base-3",
    ai_update_id: "aiu-2026-12-16",
    user_id: "base-user-3",
    participant_name: "Nadia Permatasari",
    participant_email: "nadia.permatasari@example.com",
    participant_whatsapp: "081298761234",
    registered_at: "2026-12-01T14:20:00.000Z",
  },
  {
    id: "aiu-reg-base-4",
    ai_update_id: "aiu-2026-11-25",
    user_id: "base-user-4",
    participant_name: "Fajar Nugroho",
    participant_email: "fajar.nugroho@example.com",
    participant_whatsapp: "081567892211",
    registered_at: "2026-11-24T11:45:00.000Z",
  },
];

interface LocalAiUpdatesStore {
  items?: AiUpdateRecord[];
  deletedIds?: string[];
  registrations?: AiUpdateRegistrationRecord[];
}

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function readLocalAiStore(): Promise<LocalAiUpdatesStore> {
  try {
    const raw = await fs.readFile(AI_UPDATE_STORE_FILE, "utf8");
    return safeJsonParse<LocalAiUpdatesStore>(raw, {});
  } catch {
    return {};
  }
}

async function writeLocalAiStore(
  patch: Partial<LocalAiUpdatesStore>,
): Promise<boolean> {
  try {
    const current = await readLocalAiStore();
    const next: LocalAiUpdatesStore = { ...current, ...patch };
    await fs.writeFile(AI_UPDATE_STORE_FILE, JSON.stringify(next), "utf8");
    return true;
  } catch {
    return false;
  }
}

export async function clearDemoAiUpdatesStore(): Promise<void> {
  try {
    await fs.rm(AI_UPDATE_STORE_FILE, { force: true });
  } catch {
    // ignore if missing
  }
}

export function normalizeAiUpdateStatus(item: AiUpdateRecord): AiUpdateRecord {
  if (
    item.status === "published" &&
    new Date(item.end_at).getTime() <= Date.now()
  ) {
    return {
      ...item,
      status: "completed",
    };
  }
  return item;
}

export async function readCustomAiUpdates(): Promise<AiUpdateRecord[]> {
  const fileStore = await readLocalAiStore();
  if (Array.isArray(fileStore.items)) {
    return fileStore.items;
  }
  const store = await cookies();
  return safeJsonParse<AiUpdateRecord[]>(
    store.get(AI_UPDATES_COOKIE)?.value,
    [],
  );
}

export async function readDeletedAiUpdateIds(): Promise<string[]> {
  const fileStore = await readLocalAiStore();
  return Array.isArray(fileStore.deletedIds) ? fileStore.deletedIds : [];
}

export async function writeCustomAiUpdates(
  items: AiUpdateRecord[],
): Promise<void> {
  const sliced = items.slice(0, 40);
  const wrote = await writeLocalAiStore({ items: sliced });
  if (!wrote) {
    const store = await cookies();
    store.set(AI_UPDATES_COOKIE, JSON.stringify(sliced.slice(0, 8)), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
}

export async function markAiUpdateDeleted(id: string): Promise<void> {
  const current = await readLocalAiStore();
  const prevDeleted = Array.isArray(current.deletedIds)
    ? current.deletedIds
    : [];
  const deletedIds = prevDeleted.includes(id)
    ? prevDeleted
    : [...prevDeleted, id];
  const items = Array.isArray(current.items)
    ? current.items.filter((i) => i.id !== id)
    : undefined;

  await writeLocalAiStore({
    deletedIds,
    ...(items !== undefined ? { items } : {}),
  });
}

export async function readAllUserAiUpdateRegistrations(): Promise<
  AiUpdateRegistrationRecord[]
> {
  const [fileStore, cookieStore] = await Promise.all([
    readLocalAiStore(),
    cookies(),
  ]);
  const fromFile = Array.isArray(fileStore.registrations)
    ? fileStore.registrations
    : [];
  const fromCookie = safeJsonParse<AiUpdateRegistrationRecord[]>(
    cookieStore.get(AI_UPDATE_REGS_COOKIE)?.value,
    [],
  );

  const byKey = new Map<string, AiUpdateRegistrationRecord>();
  for (const r of [...fromFile, ...fromCookie]) {
    byKey.set(`${r.ai_update_id}:${r.user_id}`, r);
  }
  return Array.from(byKey.values());
}

async function persistUserAiUpdateRegistrations(
  allRegs: AiUpdateRegistrationRecord[],
): Promise<void> {
  const trimmed = allRegs.slice(0, 200);
  await writeLocalAiStore({ registrations: trimmed });
  const store = await cookies();
  store.set(AI_UPDATE_REGS_COOKIE, JSON.stringify(trimmed.slice(0, 25)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getAllAiUpdates(): Promise<AiUpdateRecord[]> {
  const [custom, deletedIds] = await Promise.all([
    readCustomAiUpdates(),
    readDeletedAiUpdateIds(),
  ]);
  const deletedSet = new Set(deletedIds);
  const byId = new Map<string, AiUpdateRecord>();

  for (const item of SAMPLE_AI_UPDATES) {
    if (!deletedSet.has(item.id)) {
      byId.set(item.id, item);
    }
  }
  for (const item of custom) {
    if (!deletedSet.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  return Array.from(byId.values())
    .map(normalizeAiUpdateStatus)
    .sort((a, b) => {
      const aUpcoming = a.status === "published";
      const bUpcoming = b.status === "published";
      if (aUpcoming && !bUpcoming) return -1;
      if (!aUpcoming && bUpcoming) return 1;
      if (aUpcoming && bUpcoming) {
        return new Date(a.start_at).getTime() - new Date(b.start_at).getTime();
      }
      return new Date(b.start_at).getTime() - new Date(a.start_at).getTime();
    });
}

export async function getPublishedAiUpdates(): Promise<{
  upcoming: AiUpdateRecord[];
  completed: AiUpdateRecord[];
}> {
  const all = await getAllAiUpdates();
  return {
    upcoming: all.filter((item) => item.status === "published"),
    completed: all.filter((item) => item.status === "completed"),
  };
}

export async function getAdminAiUpdatesWithStats(): Promise<
  AiUpdateWithStats[]
> {
  const [items, userRegs] = await Promise.all([
    getAllAiUpdates(),
    readAllUserAiUpdateRegistrations(),
  ]);

  const combinedRegs = [...userRegs, ...BASELINE_AI_REGISTRANTS];

  return items.map((item) => {
    const regsForItem = combinedRegs
      .filter((r) => r.ai_update_id === item.id)
      .sort(
        (a, b) =>
          new Date(b.registered_at).getTime() -
          new Date(a.registered_at).getTime(),
      );
    const liveRegsCount = userRegs.filter(
      (r) => r.ai_update_id === item.id,
    ).length;

    return {
      ...item,
      registeredCount: item.base_registered_count + liveRegsCount,
      registrants: regsForItem,
    };
  });
}

async function resolveCurrentParticipantContext(): Promise<{
  signedIn: boolean;
  userId: string;
  name: string;
  email: string;
  whatsapp: string;
  onboardingCompleted: boolean;
} | null> {
  if (!isSupabaseConfigured()) {
    const store = await cookies();
    const raw = store.get("ruangai_mvp_session")?.value;
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as { signedIn?: boolean };
      if (!parsed.signedIn) return null;
    } catch {
      return null;
    }

    const profile = await readDemoProfile();
    return {
      signedIn: true,
      userId: DEMO_USER_ID,
      name: profile.certificate_name || profile.full_name || "Peserta RuangAI",
      email: profile.email || "peserta@ruangai.id",
      whatsapp: profile.whatsapp_number || "",
      onboardingCompleted: Boolean(profile.onboarding_completed),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("full_name, certificate_name, email, whatsapp_number, onboarding_completed")
    .eq("id", user.id)
    .maybeSingle();

  return {
    signedIn: true,
    userId: user.id,
    name:
      profileRow?.certificate_name ||
      profileRow?.full_name ||
      user.user_metadata?.full_name ||
      "Peserta RuangAI",
    email: profileRow?.email || user.email || "",
    whatsapp: profileRow?.whatsapp_number || "",
    onboardingCompleted: Boolean(profileRow?.onboarding_completed),
  };
}

export async function recordParticipantAiUpdateRegistration(
  aiUpdateId: string,
): Promise<
  | { status: "registered"; youtubeUrl: string; item: AiUpdateRecord }
  | { status: "requires_auth" }
  | { status: "requires_survey" }
  | { status: "not_found" }
> {
  const [participant, allUpdates] = await Promise.all([
    resolveCurrentParticipantContext(),
    getAllAiUpdates(),
  ]);

  const item = allUpdates.find((u) => u.id === aiUpdateId);
  if (!item) {
    return { status: "not_found" };
  }

  if (!participant || !participant.signedIn) {
    return { status: "requires_auth" };
  }

  if (!participant.onboardingCompleted) {
    return { status: "requires_survey" };
  }

  const allRegs = await readAllUserAiUpdateRegistrations();
  const existing = allRegs.find(
    (r) => r.ai_update_id === item.id && r.user_id === participant.userId,
  );

  if (!existing) {
    const newReg: AiUpdateRegistrationRecord = {
      id: crypto.randomUUID(),
      ai_update_id: item.id,
      user_id: participant.userId,
      participant_name: participant.name,
      participant_email: participant.email,
      participant_whatsapp: participant.whatsapp,
      registered_at: new Date().toISOString(),
    };
    await persistUserAiUpdateRegistrations([newReg, ...allRegs]);
  }

  return {
    status: "registered",
    youtubeUrl: item.youtube_url || DEFAULT_AI_UPDATE_YOUTUBE_URL,
    item,
  };
}

export async function getParticipantAiUpdateHistory(): Promise<
  Array<{
    registration: AiUpdateRegistrationRecord;
    aiUpdate: AiUpdateRecord;
  }>
> {
  const [participant, allUpdates, allRegs] = await Promise.all([
    resolveCurrentParticipantContext(),
    getAllAiUpdates(),
    readAllUserAiUpdateRegistrations(),
  ]);

  if (!participant) return [];

  const updateById = new Map(allUpdates.map((u) => [u.id, u]));

  return allRegs
    .filter(
      (r) =>
        r.user_id === participant.userId ||
        (participant.email &&
          r.participant_email.toLowerCase() === participant.email.toLowerCase()),
    )
    .map((registration) => {
      const aiUpdate = updateById.get(registration.ai_update_id);
      if (!aiUpdate) return null;
      return { registration, aiUpdate };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort(
      (a, b) =>
        new Date(b.registration.registered_at).getTime() -
        new Date(a.registration.registered_at).getTime(),
    );
}
