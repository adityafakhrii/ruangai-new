"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  DEFAULT_AI_UPDATE_YOUTUBE_URL,
  getAllAiUpdates,
  markAiUpdateDeleted,
  readCustomAiUpdates,
  recordParticipantAiUpdateRegistration,
  writeCustomAiUpdates,
  type AiUpdateRecord,
} from "@/lib/ai-updates";

const SaveAiUpdateSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(4, "Judul AI Update minimal 4 karakter.").max(140),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi singkat minimal 10 karakter.")
    .max(500),
  start_at: z.string().min(10, "Tanggal dan waktu tayang wajib diisi."),
  youtube_url: z.string().trim().optional(),
  banner_url: z.string().trim().optional(),
  status: z.enum(["published", "completed", "archived"]).default("published"),
});

function toWibIso(localDateTime: string): string {
  if (localDateTime.includes("Z") || /[+-]\d{2}:\d{2}$/.test(localDateTime)) {
    return new Date(localDateTime).toISOString();
  }
  return new Date(`${localDateTime}:00+07:00`).toISOString();
}

function slugifyTitle(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || `ai-update-${Date.now()}`
  );
}

export async function saveAiUpdateAction(
  payload: z.input<typeof SaveAiUpdateSchema>,
): Promise<{ item?: AiUpdateRecord; error?: string }> {
  const parsed = SaveAiUpdateSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Data AI Update belum lengkap.",
    };
  }

  const data = parsed.data;
  const startIso = toWibIso(data.start_at);
  const endIso = new Date(
    new Date(startIso).getTime() + 90 * 60_000,
  ).toISOString();

  const rawYoutube = data.youtube_url?.trim();
  const youtubeUrl = rawYoutube
    ? rawYoutube.startsWith("http://") || rawYoutube.startsWith("https://")
      ? rawYoutube
      : `https://${rawYoutube}`
    : DEFAULT_AI_UPDATE_YOUTUBE_URL;

  const [allExisting, customList] = await Promise.all([
    getAllAiUpdates(),
    readCustomAiUpdates(),
  ]);

  const existingMatch = data.id
    ? allExisting.find((item) => item.id === data.id)
    : undefined;

  const id = existingMatch?.id ?? `aiu-${crypto.randomUUID().slice(0, 8)}`;
  const record: AiUpdateRecord = {
    id,
    slug: existingMatch?.slug ?? slugifyTitle(data.title),
    title: data.title,
    description: data.description,
    banner_url: data.banner_url?.trim() || "/images/events/poster-ai-update.jpg",
    start_at: startIso,
    end_at: endIso,
    youtube_url: youtubeUrl,
    status: data.status,
    base_registered_count: existingMatch?.base_registered_count ?? 0,
    created_at: existingMatch?.created_at ?? new Date().toISOString(),
  };

  const nextCustom = [
    record,
    ...customList.filter((item) => item.id !== record.id),
  ];
  await writeCustomAiUpdates(nextCustom);

  revalidatePath("/");
  revalidatePath("/ai-update");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/admin/ai-updates");

  return { item: record };
}

export async function deleteAiUpdateAction(
  id: string,
): Promise<{ ok?: true; error?: string }> {
  if (!id) return { error: "ID AI Update tidak valid." };
  await markAiUpdateDeleted(id);

  revalidatePath("/");
  revalidatePath("/ai-update");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/admin/ai-updates");

  return { ok: true };
}

export async function registerAiUpdateAction(aiUpdateId: string) {
  const result = await recordParticipantAiUpdateRegistration(aiUpdateId);
  if (result.status === "registered") {
    revalidatePath("/dashboard");
    revalidatePath("/admin");
    revalidatePath("/admin/ai-updates");
  }
  return result;
}
