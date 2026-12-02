"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { normalizeVideoEmbedUrl } from "@/lib/video/embed";
import {
  getAllAdminEvents,
  markDemoEventDeleted,
  readDemoAdminAssets,
  readDemoAdminEvents,
  readDemoCheckins,
  writeDemoAdminAssets,
  writeDemoAdminEvents,
  writeDemoCheckins,
  type AdminEventExtended,
} from "@/lib/admin";
import {
  DEMO_USER_ID,
  generateCertificateCode,
  generateDemoId,
  readDemoCertificates,
  readDemoProfile,
  readDemoRegistrations,
  writeDemoCertificates,
} from "@/lib/demo-store";
import {
  writeDemoPromoBanner,
  type PromoBannerConfig,
} from "@/lib/promo-banner";
import {
  readDemoVouchers,
  writeDemoVouchers,
  type AdminVoucherRecord,
} from "@/lib/vouchers";
import {
  deleteDemoMentor,
  slugifyMentorName,
  upsertDemoMentor,
} from "@/lib/mentors";
import type { EventTier, MentorRecord } from "@/types/database";

const TierSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Nama paket wajib diisi."),
  price: z.coerce.number().int().min(0, "Harga promo tidak boleh negatif."),
  original_price: z.coerce.number().int().min(0).nullable().optional(),
  quota: z.coerce.number().int().min(1, "Kuota minimal 1 kursi."),
  benefits: z.array(z.string()).default([]),
  includes_materials: z.boolean().default(true),
  includes_recording: z.boolean().default(true),
  is_popular: z.boolean().default(false),
});

const PromptItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Judul prompt wajib diisi."),
  prompt: z.string().trim().min(1, "Isi prompt wajib diisi."),
  notes: z.string().trim().optional(),
});

const SaveEventSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(4, "Judul event minimal 4 karakter."),
  slug: z
    .string()
    .trim()
    .min(3)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
  subtitle: z.string().trim().optional(),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter."),
  category: z.enum(["webinar", "workshop"]),
  format: z.enum(["online", "offline"]),
  status: z.enum(["draft", "published", "completed", "archived"]),
  banner_url: z.string().trim().optional(),
  start_at: z.string().min(10, "Jadwal mulai wajib diisi."),
  end_at: z.string().min(10, "Jadwal selesai wajib diisi."),
  mentor_id: z.string().trim().optional(),
  mentor_ids: z.array(z.string().trim()).default([]),
  speaker_name: z.string().trim().optional(),
  speaker_role: z.string().trim().optional(),
  speaker_avatar_url: z.string().trim().optional(),
  audience_guide: z.string().trim().optional(),
  preparation_guide: z.string().trim().optional(),
  learning_points: z.array(z.string()).default([]),
  meeting_platform: z.string().trim().optional(),
  meeting_url: z.string().trim().optional(),
  meeting_passcode: z.string().trim().optional(),
  venue_name: z.string().trim().optional(),
  venue_city: z.string().trim().optional(),
  venue_address: z.string().trim().optional(),
  maps_url: z.string().trim().optional(),
  certificate_signer_name: z.string().trim().optional(),
  certificate_signer_role: z.string().trim().optional(),
  prompts: z.array(PromptItemSchema).default([]),
  tiers: z.array(TierSchema).min(1, "Minimal harus ada 1 paket tiket."),
});

async function assertSupabaseAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sesi admin tidak valid.");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (!profile || !["admin", "super_admin"].includes(profile.role)) {
    throw new Error("Akses ditolak. Hanya admin yang dapat melakukan aksi ini.");
  }
  return { supabase, userId: user.id };
}

function toWibIso(localDateTime: string): string {
  if (localDateTime.includes("Z") || /[+-]\d{2}:\d{2}$/.test(localDateTime)) {
    return new Date(localDateTime).toISOString();
  }
  return new Date(`${localDateTime}:00+07:00`).toISOString();
}

export async function saveEventAction(
  payload: z.input<typeof SaveEventSchema>,
): Promise<{ eventId?: string; error?: string }> {
  const parsed = SaveEventSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data event belum lengkap.",
    };
  }

  const data = parsed.data;
  const startIso = toWibIso(data.start_at);
  const endIso = toWibIso(data.end_at);

  if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
    return { error: "Waktu selesai harus lebih akhir daripada waktu mulai." };
  }

  if (!isSupabaseConfigured()) {
    const existingAll = await getAllAdminEvents();
    const existingCustom = await readDemoAdminEvents();
    const eventId = data.id || generateDemoId();
    const existingRecord = existingAll.find((e) => e.id === eventId);

    const normalizedTiers: EventTier[] = data.tiers.map((t, index) => {
      const prevTier = existingRecord?.tiers?.find((pt) => pt.id === t.id);
      return {
        id: t.id || `tier-${eventId.slice(0, 6)}-${index + 1}`,
        event_id: eventId,
        name: t.name,
        price: t.price,
        original_price:
          t.original_price && t.original_price > t.price
            ? t.original_price
            : null,
        quota: t.quota,
        seats_reserved: prevTier?.seats_reserved ?? 0,
        benefits: t.benefits,
        includes_materials: t.includes_materials,
        includes_recording: t.includes_recording,
        is_popular: t.is_popular,
        sort_order: index + 1,
      };
    });

    const nextEvent: AdminEventExtended = {
      id: eventId,
      slug: data.slug,
      title: data.title,
      subtitle: data.subtitle || null,
      description: data.description,
      category: data.category,
      format: data.format,
      status: data.status,
      banner_url:
        data.banner_url !== undefined
          ? data.banner_url || null
          : (existingRecord?.banner_url ?? null),
      start_at: startIso,
      end_at: endIso,
      registration_closes_at: null,
      learning_points: data.learning_points,
      mentor_id: data.mentor_ids[0] || data.mentor_id || null,
      mentor_ids: Array.from(
        new Set(
          data.mentor_ids.length > 0
            ? data.mentor_ids.filter(Boolean)
            : data.mentor_id
              ? [data.mentor_id]
              : [],
        ),
      ),
      speaker_name: data.speaker_name || "Tim Pengajar RuangAI",
      speaker_role: data.speaker_role || "RuangAI by CODEPOLITAN",
      speaker_avatar_url: data.speaker_avatar_url || null,
      audience_guide: data.audience_guide || null,
      preparation_guide: data.preparation_guide || null,
      meeting_platform:
        data.format === "online" ? data.meeting_platform || "Zoom Meeting" : null,
      meeting_url: data.format === "online" ? data.meeting_url || null : null,
      meeting_passcode:
        data.format === "online" ? data.meeting_passcode || null : null,
      venue_name: data.format === "offline" ? data.venue_name || null : null,
      venue_city: data.format === "offline" ? data.venue_city || null : null,
      venue_address:
        data.format === "offline" ? data.venue_address || null : null,
      maps_url: data.format === "offline" ? data.maps_url || null : null,
      certificate_signer_name:
        data.certificate_signer_name || "Tim RuangAI by CODEPOLITAN",
      certificate_signer_role:
        data.certificate_signer_role || "Program Director",
      completed_at:
        data.status === "completed"
          ? existingRecord?.completed_at ?? new Date().toISOString()
          : null,
      prompts: data.prompts,
      tiers: normalizedTiers,
    };

    const filtered = existingCustom.filter((e) => e.id !== eventId);
    await writeDemoAdminEvents([nextEvent, ...filtered]);

    revalidatePath("/admin", "layout");
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath("/events");
    revalidatePath(`/events/${data.slug}`);
    revalidatePath("/");
    return { eventId };
  }

  try {
    const { supabase, userId } = await assertSupabaseAdmin();
    const eventPayload = {
      slug: data.slug,
      title: data.title,
      subtitle: data.subtitle || null,
      description: data.description,
      category: data.category,
      format: data.format,
      status: data.status,
      ...(data.banner_url !== undefined
        ? { banner_url: data.banner_url || null }
        : {}),
      start_at: startIso,
      end_at: endIso,
      learning_points: data.learning_points,
      speaker_name: data.speaker_name || null,
      speaker_role: data.speaker_role || null,
      speaker_avatar_url: data.speaker_avatar_url || null,
      meeting_platform:
        data.format === "online" ? data.meeting_platform || "Zoom Meeting" : null,
      meeting_url: data.format === "online" ? data.meeting_url || null : null,
      meeting_passcode:
        data.format === "online" ? data.meeting_passcode || null : null,
      venue_name: data.format === "offline" ? data.venue_name || null : null,
      venue_city: data.format === "offline" ? data.venue_city || null : null,
      venue_address:
        data.format === "offline" ? data.venue_address || null : null,
      maps_url: data.format === "offline" ? data.maps_url || null : null,
      certificate_signer_name:
        data.certificate_signer_name || "Tim RuangAI by CODEPOLITAN",
      certificate_signer_role:
        data.certificate_signer_role || "Program Director",
      prompts: data.prompts,
    };

    let eventId = data.id;
    if (eventId) {
      const { error } = await supabase
        .from("events")
        .update(eventPayload)
        .eq("id", eventId);
      if (error) return { error: error.message };
    } else {
      const { data: created, error } = await supabase
        .from("events")
        .insert({ ...eventPayload, created_by: userId })
        .select("id")
        .single();
      if (error || !created) return { error: error?.message ?? "Gagal membuat event." };
      eventId = created.id;
    }

    for (let i = 0; i < data.tiers.length; i++) {
      const t = data.tiers[i];
      if (t.id && /^[0-9a-f-]{36}$/i.test(t.id)) {
        await supabase
          .from("event_tiers")
          .update({
            name: t.name,
            price: t.price,
            quota: t.quota,
            benefits: t.benefits,
            includes_materials: t.includes_materials,
            includes_recording: t.includes_recording,
            sort_order: i + 1,
          })
          .eq("id", t.id);
      } else {
        await supabase.from("event_tiers").insert({
          event_id: eventId,
          name: t.name,
          price: t.price,
          quota: t.quota,
          benefits: t.benefits,
          includes_materials: t.includes_materials,
          includes_recording: t.includes_recording,
          sort_order: i + 1,
        });
      }
    }

    revalidatePath("/admin", "layout");
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath("/events");
    revalidatePath(`/events/${data.slug}`);
    revalidatePath("/");
    return { eventId };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menyimpan event.",
    };
  }
}

export async function completeEventAction(
  eventId: string,
): Promise<{ issuedCount?: number; error?: string }> {
  if (!isSupabaseConfigured()) {
    const [allEvents, customEvents, regs, certs, profile] = await Promise.all([
      getAllAdminEvents(),
      readDemoAdminEvents(),
      readDemoRegistrations(),
      readDemoCertificates(),
      readDemoProfile(),
    ]);

    const target = allEvents.find((e) => e.id === eventId);
    if (!target) return { error: "Event tidak ditemukan." };

    const updatedEvent: AdminEventExtended = {
      ...target,
      status: "completed",
      completed_at: target.completed_at ?? new Date().toISOString(),
    };
    await writeDemoAdminEvents([
      updatedEvent,
      ...customEvents.filter((e) => e.id !== eventId),
    ]);

    const eventRegs = regs.filter(
      (r) => r.event_id === eventId && r.status === "confirmed",
    );
    const existingCertRegIds = new Set(certs.map((c) => c.registration_id));
    const newCerts = eventRegs
      .filter((r) => !existingCertRegIds.has(r.id))
      .map((r) => ({
        id: generateDemoId(),
        certificate_code: generateCertificateCode(),
        registration_id: r.id,
        user_id: DEMO_USER_ID,
        event_id: eventId,
        recipient_name: profile.certificate_name || profile.full_name,
        issued_at: new Date().toISOString(),
      }));

    if (newCerts.length > 0) {
      await writeDemoCertificates([...newCerts, ...certs]);
    }

    revalidatePath("/admin", "layout");
    revalidatePath("/dashboard", "layout");
    revalidatePath("/events");
    return { issuedCount: newCerts.length };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { data, error } = await supabase.rpc(
      "complete_event_and_issue_certificates",
      { p_event_id: eventId },
    );
    if (error) return { error: error.message };

    revalidatePath("/admin", "layout");
    revalidatePath("/dashboard", "layout");
    revalidatePath("/events");
    return { issuedCount: Number(data ?? 0) };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Gagal menyelesaikan event.",
    };
  }
}

const EventStatusSchema = z.enum(["draft", "published", "completed", "archived"]);

export async function updateEventStatusAction(
  eventId: string,
  nextStatus: z.infer<typeof EventStatusSchema>,
): Promise<{ status?: z.infer<typeof EventStatusSchema>; issuedCount?: number; error?: string }> {
  const parsed = EventStatusSchema.safeParse(nextStatus);
  if (!parsed.success) {
    return { error: "Status event tidak valid." };
  }

  const targetStatus = parsed.data;
  if (targetStatus === "completed") {
    const res = await completeEventAction(eventId);
    if (res.error) return { error: res.error };
    return { status: "completed", issuedCount: res.issuedCount ?? 0 };
  }

  if (!isSupabaseConfigured()) {
    const [allEvents, customEvents] = await Promise.all([
      getAllAdminEvents(),
      readDemoAdminEvents(),
    ]);
    const target = allEvents.find((e) => e.id === eventId);
    if (!target) return { error: "Event tidak ditemukan." };

    if (
      targetStatus === "published" &&
      new Date(target.end_at).getTime() <= Date.now()
    ) {
      return {
        error:
          "Jadwal event ini sudah lewat. Ubah jadwal selesai terlebih dahulu untuk mempublikasikan ulang.",
      };
    }

    const updated: AdminEventExtended = {
      ...target,
      status: targetStatus,
      completed_at: null,
    };

    await writeDemoAdminEvents([
      updated,
      ...customEvents.filter((e) => e.id !== eventId),
    ]);

    revalidatePath("/admin", "layout");
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath("/events");
    revalidatePath(`/events/${target.slug}`);
    revalidatePath("/");
    revalidatePath("/dashboard", "layout");
    return { status: targetStatus };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { data: existing, error: fetchErr } = await supabase
      .from("events")
      .select("id, slug, end_at")
      .eq("id", eventId)
      .single();

    if (fetchErr || !existing) {
      return { error: "Event tidak ditemukan." };
    }

    if (
      targetStatus === "published" &&
      new Date(existing.end_at).getTime() <= Date.now()
    ) {
      return {
        error:
          "Jadwal event ini sudah lewat. Ubah jadwal selesai terlebih dahulu untuk mempublikasikan ulang.",
      };
    }

    const { error } = await supabase
      .from("events")
      .update({ status: targetStatus, completed_at: null })
      .eq("id", eventId);

    if (error) return { error: error.message };

    revalidatePath("/admin", "layout");
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath("/events");
    revalidatePath(`/events/${existing.slug}`);
    revalidatePath("/");
    revalidatePath("/dashboard", "layout");
    return { status: targetStatus };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Gagal memperbarui status event.",
    };
  }
}

export async function deleteEventAction(
  eventId: string,
): Promise<{ ok?: boolean; error?: string }> {
  if (!eventId.trim()) {
    return { error: "ID event tidak valid." };
  }

  if (!isSupabaseConfigured()) {
    await markDemoEventDeleted(eventId);
    revalidatePath("/admin", "layout");
    revalidatePath("/events");
    revalidatePath("/");
    revalidatePath("/dashboard", "layout");
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { error } = await supabase.from("events").delete().eq("id", eventId);
    if (error) return { error: error.message };

    revalidatePath("/admin", "layout");
    revalidatePath("/events");
    revalidatePath("/");
    revalidatePath("/dashboard", "layout");
    return { ok: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menghapus event.",
    };
  }
}

export async function addEventRecordingAction(input: {
  eventId: string;
  title: string;
  rawUrl: string;
  durationLabel?: string;
}): Promise<{ ok?: true; error?: string }> {
  if (!input.title.trim()) {
    return { error: "Judul rekaman wajib diisi." };
  }

  let normalized;
  try {
    normalized = normalizeVideoEmbedUrl(input.rawUrl);
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Tautan rekaman tidak valid.",
    };
  }

  if (!isSupabaseConfigured()) {
    const assetsMap = await readDemoAdminAssets();
    const current = assetsMap[input.eventId] ?? {
      materials: [],
      recordings: [],
    };
    const nextRec = {
      id: `rec-${generateDemoId().slice(0, 8)}`,
      event_id: input.eventId,
      title: input.title.trim(),
      provider: normalized.provider,
      raw_url: normalized.rawUrl,
      embed_url: normalized.embedUrl,
      duration_label: input.durationLabel?.trim() || null,
      sort_order: current.recordings.length + 1,
    };
    assetsMap[input.eventId] = {
      ...current,
      recordings: [...current.recordings, nextRec],
    };
    await writeDemoAdminAssets(assetsMap);
    revalidatePath(`/admin/events/${input.eventId}`);
    revalidatePath(`/admin/events/${input.eventId}/recordings`);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { error } = await supabase.from("event_recordings").insert({
      event_id: input.eventId,
      title: input.title.trim(),
      provider: normalized.provider,
      raw_url: normalized.rawUrl,
      embed_url: normalized.embedUrl,
      duration_label: input.durationLabel?.trim() || null,
    });
    if (error) return { error: error.message };
    revalidatePath(`/admin/events/${input.eventId}`);
    revalidatePath(`/admin/events/${input.eventId}/recordings`);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Gagal menambahkan rekaman.",
    };
  }
}

export async function deleteEventRecordingAction(
  eventId: string,
  recordingId: string,
): Promise<{ ok?: true; error?: string }> {
  if (!isSupabaseConfigured()) {
    const assetsMap = await readDemoAdminAssets();
    const current = assetsMap[eventId];
    if (current) {
      assetsMap[eventId] = {
        ...current,
        recordings: current.recordings.filter((r) => r.id !== recordingId),
      };
      await writeDemoAdminAssets(assetsMap);
    }
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath(`/admin/events/${eventId}/recordings`);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { error } = await supabase
      .from("event_recordings")
      .delete()
      .eq("id", recordingId);
    if (error) return { error: error.message };
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath(`/admin/events/${eventId}/recordings`);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menghapus rekaman.",
    };
  }
}

export async function addEventMaterialAction(
  formData: FormData,
): Promise<{ ok?: true; error?: string }> {
  const eventId = String(formData.get("eventId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const file = formData.get("file") as File | null;

  if (!eventId || !title) {
    return { error: "Judul materi PDF wajib diisi." };
  }

  if (file && file.size > 0 && file.type && file.type !== "application/pdf") {
    return { error: "Hanya file berformat PDF yang diperbolehkan." };
  }

  if (!isSupabaseConfigured()) {
    const assetsMap = await readDemoAdminAssets();
    const current = assetsMap[eventId] ?? { materials: [], recordings: [] };
    const nextMat = {
      id: `mat-${eventId}-${current.materials.length + 1}`,
      event_id: eventId,
      title,
      description: description || null,
      storage_path: `demo/${eventId}/${file?.name || "modul.pdf"}`,
      file_size_bytes: file && file.size > 0 ? file.size : 1_450_000,
      sort_order: current.materials.length + 1,
    };
    assetsMap[eventId] = {
      ...current,
      materials: [...current.materials, nextMat],
    };
    await writeDemoAdminAssets(assetsMap);
    revalidatePath(`/admin/events/${eventId}`);
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    if (!file || file.size === 0) {
      return { error: "Pilih file PDF untuk diunggah ke storage privat." };
    }

    const safeFileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const storagePath = `${eventId}/${safeFileName}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from("event-materials")
      .upload(storagePath, arrayBuffer, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) return { error: uploadError.message };

    const { error: insertError } = await supabase
      .from("event_materials")
      .insert({
        event_id: eventId,
        title,
        description: description || null,
        storage_path: storagePath,
        file_size_bytes: file.size,
      });

    if (insertError) return { error: insertError.message };
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal mengunggah PDF.",
    };
  }
}

export async function deleteEventMaterialAction(
  eventId: string,
  materialId: string,
): Promise<{ ok?: true; error?: string }> {
  if (!isSupabaseConfigured()) {
    const assetsMap = await readDemoAdminAssets();
    const current = assetsMap[eventId];
    if (current) {
      assetsMap[eventId] = {
        ...current,
        materials: current.materials.filter((m) => m.id !== materialId),
      };
      await writeDemoAdminAssets(assetsMap);
    }
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { error } = await supabase
      .from("event_materials")
      .delete()
      .eq("id", materialId);
    if (error) return { error: error.message };
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menghapus materi PDF.",
    };
  }
}

export async function toggleCheckInAction(
  registrationId: string,
  currentlyCheckedIn: boolean,
): Promise<{ ok?: true; error?: string }> {
  const nextValue = currentlyCheckedIn ? null : new Date().toISOString();

  if (!isSupabaseConfigured()) {
    const map = await readDemoCheckins();
    map[registrationId] = nextValue;
    await writeDemoCheckins(map);
    revalidatePath("/admin/registrations");
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { error } = await supabase
      .from("registrations")
      .update({ checked_in_at: nextValue })
      .eq("id", registrationId);
    if (error) return { error: error.message };
    revalidatePath("/admin/registrations");
    return { ok: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal memperbarui check-in.",
    };
  }
}

const PromoBannerSchema = z.object({
  enabled: z.boolean(),
  text: z.string().trim().max(220, "Teks promo maksimal 220 karakter."),
  link_label: z.string().trim().max(60, "Label link maksimal 60 karakter."),
  link_url: z
    .string()
    .trim()
    .max(300)
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("/") ||
        val.startsWith("https://") ||
        val.startsWith("http://"),
      "URL harus diawali /, https://, atau http://",
    ),
});

export async function savePromoBannerAction(
  input: PromoBannerConfig,
): Promise<{ ok?: true; error?: string }> {
  const parsed = PromoBannerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data banner promo tidak valid.",
    };
  }

  if (parsed.data.enabled && !parsed.data.text) {
    return { error: "Tuliskan teks info promo atau diskon terlebih dahulu." };
  }

  if (!isSupabaseConfigured()) {
    await writeDemoPromoBanner(parsed.data);
    revalidatePath("/", "layout");
    revalidatePath("/admin");
    revalidatePath("/admin/promo");
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "promo_banner",
        value: parsed.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" },
    );
    if (error) return { error: error.message };
    revalidatePath("/", "layout");
    revalidatePath("/admin");
    revalidatePath("/admin/promo");
    return { ok: true };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Gagal menyimpan banner promo.",
    };
  }
}

const CreateVoucherSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Kode voucher minimal 3 karakter.")
    .max(32, "Kode voucher maksimal 32 karakter.")
    .regex(/^[A-Za-z0-9_-]+$/, "Gunakan huruf, angka, garis bawah, atau tanda hubung."),
  discount_type: z.enum(["percent", "fixed"]),
  discount_value: z.coerce.number().int().min(1, "Nilai diskon minimal 1."),
  max_uses: z.coerce.number().int().min(1).nullable().optional(),
});

export async function createVoucherAction(input: {
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  max_uses?: number | null;
}): Promise<{ voucher?: AdminVoucherRecord; error?: string }> {
  const parsed = CreateVoucherSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data voucher tidak valid.",
    };
  }

  const code = parsed.data.code.toUpperCase();
  if (parsed.data.discount_type === "percent" && parsed.data.discount_value > 100) {
    return { error: "Diskon persen tidak boleh lebih dari 100%." };
  }

  if (!isSupabaseConfigured()) {
    const list = await readDemoVouchers();
    if (list.some((v) => v.code.toUpperCase() === code)) {
      return { error: `Kode voucher ${code} sudah ada.` };
    }
    const created: AdminVoucherRecord = {
      id: generateDemoId(),
      code,
      discount_type: parsed.data.discount_type,
      discount_value: parsed.data.discount_value,
      max_uses: parsed.data.max_uses ?? null,
      used_count: 0,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    await writeDemoVouchers([created, ...list]);
    revalidatePath("/admin/promo");
    return { voucher: created };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { data, error } = await supabase
      .from("vouchers")
      .insert({
        code,
        discount_type: parsed.data.discount_type,
        discount_value: parsed.data.discount_value,
        max_uses: parsed.data.max_uses ?? null,
        is_active: true,
      })
      .select("*")
      .single();
    if (error || !data) {
      return { error: error?.message ?? "Gagal membuat voucher." };
    }
    revalidatePath("/admin/promo");
    return {
      voucher: {
        id: String(data.id),
        code: String(data.code),
        discount_type:
          data.discount_type === "fixed" ? "fixed" : "percent",
        discount_value: Number(data.discount_value),
        max_uses: data.max_uses != null ? Number(data.max_uses) : null,
        used_count: Number(data.used_count ?? 0),
        is_active: Boolean(data.is_active ?? true),
        created_at: String(data.created_at),
      },
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal membuat voucher.",
    };
  }
}

export async function toggleVoucherAction(
  voucherId: string,
  nextActive: boolean,
): Promise<{ ok?: true; error?: string }> {
  if (!isSupabaseConfigured()) {
    const list = await readDemoVouchers();
    await writeDemoVouchers(
      list.map((v) =>
        v.id === voucherId ? { ...v, is_active: nextActive } : v,
      ),
    );
    revalidatePath("/admin/promo");
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { error } = await supabase
      .from("vouchers")
      .update({ is_active: nextActive })
      .eq("id", voucherId);
    if (error) return { error: error.message };
    revalidatePath("/admin/promo");
    return { ok: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal mengubah status voucher.",
    };
  }
}

export async function deleteVoucherAction(
  voucherId: string,
): Promise<{ ok?: true; error?: string }> {
  if (!isSupabaseConfigured()) {
    const list = await readDemoVouchers();
    await writeDemoVouchers(list.filter((v) => v.id !== voucherId));
    revalidatePath("/admin/promo");
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { error } = await supabase
      .from("vouchers")
      .delete()
      .eq("id", voucherId);
    if (error) return { error: error.message };
    revalidatePath("/admin/promo");
    return { ok: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menghapus voucher.",
    };
  }
}

const SaveMentorSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Nama mentor minimal 2 karakter."),
  role: z.string().trim().min(2, "Peran atau jabatan mentor wajib diisi."),
  organization: z.string().trim().optional(),
  avatar_url: z.string().trim().optional(),
  bio: z.string().trim().min(10, "Profil singkat mentor minimal 10 karakter."),
  expertise: z.array(z.string().trim()).default([]),
  experience: z.string().trim().optional(),
  linkedin_url: z.string().trim().optional(),
  instagram_url: z.string().trim().optional(),
  website_url: z.string().trim().optional(),
});

export async function saveMentorAction(
  payload: z.input<typeof SaveMentorSchema>,
): Promise<{ mentor?: MentorRecord; error?: string }> {
  const parsed = SaveMentorSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data mentor belum lengkap.",
    };
  }

  const data = parsed.data;
  const id = data.id?.trim() || `mentor-${generateDemoId().slice(0, 8)}`;
  const slug = slugifyMentorName(data.name);
  const mentorRecord: MentorRecord = {
    id,
    slug,
    name: data.name,
    role: data.role,
    organization: data.organization || "RuangAI by CODEPOLITAN",
    avatar_url: data.avatar_url || null,
    bio: data.bio,
    expertise: data.expertise.filter(Boolean),
    experience: data.experience || "",
    linkedin_url: data.linkedin_url || null,
    instagram_url: data.instagram_url || null,
    website_url: data.website_url || null,
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured()) {
    await upsertDemoMentor(mentorRecord);
    revalidatePath("/admin/mentors");
    revalidatePath("/admin/events", "layout");
    revalidatePath("/mentors", "layout");
    revalidatePath("/events", "layout");
    return { mentor: mentorRecord };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { data: saved, error } = await supabase
      .from("mentors")
      .upsert(mentorRecord)
      .select("*")
      .single();
    if (error) return { error: error.message };
    revalidatePath("/admin/mentors");
    revalidatePath("/admin/events", "layout");
    revalidatePath("/mentors", "layout");
    revalidatePath("/events", "layout");
    return { mentor: saved as unknown as MentorRecord };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menyimpan data mentor.",
    };
  }
}

export async function deleteMentorAction(
  mentorId: string,
): Promise<{ ok?: true; error?: string }> {
  if (!mentorId.trim()) {
    return { error: "ID mentor tidak valid." };
  }

  if (!isSupabaseConfigured()) {
    await deleteDemoMentor(mentorId);
    revalidatePath("/admin/mentors");
    revalidatePath("/admin/events", "layout");
    revalidatePath("/mentors", "layout");
    return { ok: true };
  }

  try {
    const { supabase } = await assertSupabaseAdmin();
    const { error } = await supabase
      .from("mentors")
      .delete()
      .eq("id", mentorId);
    if (error) return { error: error.message };
    revalidatePath("/admin/mentors");
    revalidatePath("/admin/events", "layout");
    revalidatePath("/mentors", "layout");
    return { ok: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menghapus mentor.",
    };
  }
}
