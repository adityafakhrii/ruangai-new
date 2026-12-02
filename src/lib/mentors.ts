import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { MentorRecord } from "@/types/database";

const MENTORS_COOKIE = "ruangai_mvp_mentors";
const MENTORS_STORE_FILE = path.join(
  os.tmpdir(),
  "ruangai-demo-mentors-store.json",
);

export const DEFAULT_DEMO_MENTORS: MentorRecord[] = [
  {
    id: "mentor-raka-pratama",
    slug: "raka-pratama",
    name: "Raka Pratama",
    role: "Lead AI Educator & Curriculum Architect",
    organization: "CODEPOLITAN",
    avatar_url: "/images/landing/mentor-1.jpg",
    bio: "Praktisi dan pengajar teknologi yang fokus menerjemahkan konsep AI menjadi panduan kerja praktis bagi pemula, pendidik, hingga tim lintas divisi di berbagai perusahaan Indonesia.",
    expertise: [
      "Fundamental AI",
      "Prompt Engineering",
      "Produktivitas Kerja",
      "Kurikulum AI Praktis",
    ],
    experience: "8+ tahun mengajar teknologi & pengembangan produk digital",
    linkedin_url: "https://linkedin.com",
    instagram_url: "https://instagram.com/codepolitan",
    website_url: "https://codepolitan.com",
    created_at: "2026-01-10T08:00:00.000Z",
  },
  {
    id: "mentor-nadia-kusuma",
    slug: "nadia-kusuma",
    name: "Nadia Kusuma",
    role: "Head of Applied AI & Workflow Strategy",
    organization: "RuangAI by CODEPOLITAN",
    avatar_url: "/images/landing/mentor-2.jpg",
    bio: "Membantu profesional marketing, riset, dan operasional merancang alur kerja berbasis AI yang rapi, terukur, dan langsung menghemat jam kerja mingguan tim.",
    expertise: [
      "AI untuk Riset & Dokumen",
      "Content Workflow",
      "SOP & Otomasi Tim",
      "Strategi Konten Digital",
    ],
    experience: "7+ tahun di product marketing & transformasi workflow tim",
    linkedin_url: "https://linkedin.com",
    instagram_url: "https://instagram.com/codepolitan",
    website_url: null,
    created_at: "2026-01-12T08:00:00.000Z",
  },
  {
    id: "mentor-dimas-hermawan",
    slug: "dimas-hermawan",
    name: "Dimas Hermawan",
    role: "Senior AI Automation Engineer",
    organization: "Nusantara Digital Labs",
    avatar_url: "/images/landing/mentor-3.jpg",
    bio: "Engineer yang membangun sistem otomasi dokumen, AI agent operasional, dan integrasi API lintas tools bisnis untuk startup serta perusahaan skala menengah.",
    expertise: [
      "AI Workflow Automation",
      "AI Agent",
      "Vibe Coding",
      "Integrasi Webhook & API",
    ],
    experience: "9+ tahun di software engineering & otomasi sistem",
    linkedin_url: "https://linkedin.com",
    instagram_url: null,
    website_url: "https://codepolitan.com",
    created_at: "2026-01-15T08:00:00.000Z",
  },
  {
    id: "mentor-budi-santoso",
    slug: "budi-santoso",
    name: "Budi Santoso",
    role: "AI Product Researcher & Tech Analyst",
    organization: "CODEPOLITAN",
    avatar_url: "/images/landing/mentor-5.jpg",
    bio: "Mengikuti rilis model AI terbaru, menguji langsung kemampuan tiap tools, lalu membagikan perbandingan yang objektif dan mudah dipahami pada sesi rutin AI Update.",
    expertise: [
      "Evaluasi Model AI",
      "AI Tools Review",
      "Creative AI",
      "Product Sprint",
    ],
    experience: "6+ tahun di riset produk teknologi & edukasi publik",
    linkedin_url: "https://linkedin.com",
    instagram_url: "https://instagram.com/codepolitan",
    website_url: null,
    created_at: "2026-01-18T08:00:00.000Z",
  },
  {
    id: "mentor-fajar-nugroho",
    slug: "fajar-nugroho",
    name: "Fajar Nugroho",
    role: "Business Automation Advisor",
    organization: "RuangAI Partner Network",
    avatar_url: "/images/landing/mentor-1.jpg",
    bio: "Pendamping pelaku UMKM dan founder bisnis dalam memanfaatkan AI untuk layanan pelanggan, rekap keuangan sederhana, hingga pembuatan katalog dan konten pemasaran.",
    expertise: [
      "AI untuk UMKM",
      "Otomasi Layanan Pelanggan",
      "Katalog & Konten Bisnis",
      "Strategi Operasional",
    ],
    experience: "10+ tahun mendampingi pertumbuhan UMKM & bisnis lokal",
    linkedin_url: "https://linkedin.com",
    instagram_url: null,
    website_url: null,
    created_at: "2026-01-20T08:00:00.000Z",
  },
  {
    id: "mentor-tim-ruangai",
    slug: "tim-pengajar-ruangai",
    name: "Tim Pengajar RuangAI",
    role: "Praktisi & Fasilitator Resmi",
    organization: "RuangAI by CODEPOLITAN",
    avatar_url: null,
    bio: "Kolaborasi tim mentor dan praktisi resmi RuangAI by CODEPOLITAN yang memandu sesi pengantar, klinik praktik langsung, dan pendampingan komunitas.",
    expertise: [
      "Literasi AI",
      "Praktik Langsung",
      "Pendampingan Komunitas",
    ],
    experience: "Bagian dari ekosistem edukasi teknologi CODEPOLITAN sejak 2016",
    linkedin_url: "https://linkedin.com",
    instagram_url: "https://instagram.com/codepolitan",
    website_url: "https://codepolitan.com",
    created_at: "2026-01-22T08:00:00.000Z",
  },
];

interface LocalMentorStore {
  mentors?: MentorRecord[];
  deletedIds?: string[];
}

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function slugifyMentorName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "mentor"
  );
}

async function readLocalMentorStore(): Promise<LocalMentorStore> {
  try {
    const raw = await fs.readFile(MENTORS_STORE_FILE, "utf8");
    return safeJsonParse<LocalMentorStore>(raw, {});
  } catch {
    return {};
  }
}

async function writeLocalMentorStore(
  patch: Partial<LocalMentorStore>,
): Promise<boolean> {
  try {
    const current = await readLocalMentorStore();
    await fs.writeFile(
      MENTORS_STORE_FILE,
      JSON.stringify({ ...current, ...patch }),
      "utf8",
    );
    return true;
  } catch {
    return false;
  }
}

export async function clearDemoMentorsStore(): Promise<void> {
  try {
    await fs.rm(MENTORS_STORE_FILE, { force: true });
  } catch {
    // ignore
  }
}

export async function readDemoMentors(): Promise<MentorRecord[]> {
  const fileStore = await readLocalMentorStore();
  const deletedSet = new Set(fileStore.deletedIds ?? []);

  let custom: MentorRecord[] = [];
  if (Array.isArray(fileStore.mentors)) {
    custom = fileStore.mentors;
  } else {
    const store = await cookies();
    custom = safeJsonParse<MentorRecord[]>(
      store.get(MENTORS_COOKIE)?.value,
      [],
    );
  }

  const byId = new Map<string, MentorRecord>();
  for (const m of DEFAULT_DEMO_MENTORS) {
    if (!deletedSet.has(m.id)) byId.set(m.id, m);
  }
  for (const m of custom) {
    if (!deletedSet.has(m.id)) byId.set(m.id, m);
  }

  return Array.from(byId.values()).sort((a, b) =>
    a.name.localeCompare(b.name, "id"),
  );
}

export async function upsertDemoMentor(mentor: MentorRecord): Promise<void> {
  const fileStore = await readLocalMentorStore();
  const existing = Array.isArray(fileStore.mentors) ? fileStore.mentors : [];
  const next = [mentor, ...existing.filter((m) => m.id !== mentor.id)];
  const deletedIds = (fileStore.deletedIds ?? []).filter(
    (id) => id !== mentor.id,
  );
  const wrote = await writeLocalMentorStore({ mentors: next, deletedIds });
  if (!wrote) {
    const store = await cookies();
    store.set(MENTORS_COOKIE, JSON.stringify(next.slice(0, 12)), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
  }
}

export async function deleteDemoMentor(mentorId: string): Promise<void> {
  const fileStore = await readLocalMentorStore();
  const existing = Array.isArray(fileStore.mentors) ? fileStore.mentors : [];
  const next = existing.filter((m) => m.id !== mentorId);
  const prevDeleted = Array.isArray(fileStore.deletedIds)
    ? fileStore.deletedIds
    : [];
  const deletedIds = prevDeleted.includes(mentorId)
    ? prevDeleted
    : [...prevDeleted, mentorId];
  await writeLocalMentorStore({ mentors: next, deletedIds });
}

export async function getAllMentors(): Promise<MentorRecord[]> {
  if (!isSupabaseConfigured()) {
    return readDemoMentors();
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("mentors")
      .select("*")
      .order("name", { ascending: true });
    if (error || !data || data.length === 0) {
      return DEFAULT_DEMO_MENTORS;
    }
    return data as unknown as MentorRecord[];
  } catch {
    return DEFAULT_DEMO_MENTORS;
  }
}

export async function getMentorBySlug(
  slug: string,
): Promise<MentorRecord | null> {
  const target = slug.trim().toLowerCase();
  const all = await getAllMentors();
  return (
    all.find(
      (m) =>
        m.slug.toLowerCase() === target ||
        slugifyMentorName(m.name) === target,
    ) ?? null
  );
}

export async function findMentorForEvent(event: {
  mentor_id?: string | null;
  mentor_ids?: string[];
  speaker_name?: string | null;
}): Promise<MentorRecord | null> {
  const list = await findMentorsForEvent(event);
  return list[0] ?? null;
}

export async function findMentorsForEvent(event: {
  mentor_id?: string | null;
  mentor_ids?: string[];
  speaker_name?: string | null;
}): Promise<MentorRecord[]> {
  const all = await getAllMentors();
  const matched: MentorRecord[] = [];
  const seen = new Set<string>();

  const idList = [
    ...(Array.isArray(event.mentor_ids) ? event.mentor_ids : []),
    ...(event.mentor_id ? [event.mentor_id] : []),
  ].filter(Boolean);

  for (const id of idList) {
    const found = all.find((m) => m.id === id);
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      matched.push(found);
    }
  }

  if (matched.length === 0 && event.speaker_name) {
    const names = event.speaker_name
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    for (const norm of names) {
      const found = all.find((m) => m.name.trim().toLowerCase() === norm);
      if (found && !seen.has(found.id)) {
        seen.add(found.id);
        matched.push(found);
      }
    }
  }

  return matched;
}
