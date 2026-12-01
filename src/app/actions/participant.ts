"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  completeOnboarding,
  saveEventFeedback,
  saveParticipantProfile,
  unlockDemoCertificate,
} from "@/lib/participant";

const ProfileSchema = z.object({
  certificate_name: z
    .string()
    .trim()
    .min(2, "Nama sertifikat minimal 2 karakter.")
    .max(100, "Nama sertifikat maksimal 100 karakter."),
  whatsapp_number: z
    .string()
    .trim()
    .max(24, "Nomor WhatsApp terlalu panjang.")
    .refine(
      (val) => val === "" || /^[+0-9\s-]{8,24}$/.test(val),
      "Gunakan angka yang valid untuk nomor WhatsApp.",
    ),
  city: z.string().trim().max(80).optional(),
  occupation: z.string().trim().max(80),
  organization: z.string().trim().max(100),
  referral_source: z.string().trim().max(120).optional(),
});

export async function updateProfileAction(input: {
  certificate_name: string;
  whatsapp_number: string;
  city?: string;
  occupation: string;
  organization: string;
  referral_source?: string;
}): Promise<{ ok?: true; error?: string }> {
  const parsed = ProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data profil tidak valid.",
    };
  }

  const res = await saveParticipantProfile(parsed.data);
  if ("error" in res) {
    return { error: res.error };
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/profile");
  return { ok: true };
}

const OnboardingSchema = z.object({
  whatsapp_number: z
    .string()
    .trim()
    .min(8, "Masukkan nomor WhatsApp aktif minimal 8 digit.")
    .max(24, "Nomor WhatsApp terlalu panjang.")
    .refine(
      (val) => /^[+0-9\s-]{8,24}$/.test(val),
      "Gunakan angka yang valid untuk nomor WhatsApp.",
    ),
  city: z
    .string()
    .trim()
    .min(2, "Pilih atau tuliskan domisili kota Anda.")
    .max(80),
  occupation: z
    .string()
    .trim()
    .min(2, "Pilih atau tuliskan profesi atau pekerjaan Anda.")
    .max(80),
  organization: z
    .string()
    .trim()
    .min(2, "Tuliskan instansi, usaha, kampus, atau komunitas Anda.")
    .max(100),
  referral_source: z
    .string()
    .trim()
    .min(2, "Pilih atau tuliskan dari mana Anda tahu RuangAI.")
    .max(120),
  ai_survey: z.object({
    frequency: z
      .string()
      .trim()
      .min(2, "Jawab pertanyaan 1 terlebih dahulu.")
      .max(240),
    goal: z
      .string()
      .trim()
      .min(2, "Jawab pertanyaan 2 terlebih dahulu.")
      .max(240),
    priority_topic: z
      .string()
      .trim()
      .min(2, "Jawab pertanyaan 3 terlebih dahulu.")
      .max(240),
  }),
});

export async function completeOnboardingAction(input: {
  whatsapp_number: string;
  city: string;
  occupation: string;
  organization: string;
  referral_source: string;
  ai_survey: {
    frequency: string;
    goal: string;
    priority_topic: string;
  };
}): Promise<{ ok?: true; error?: string }> {
  const parsed = OnboardingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Lengkapi seluruh data terlebih dahulu.",
    };
  }

  const res = await completeOnboarding(parsed.data);
  if ("error" in res) {
    return { error: res.error };
  }

  revalidatePath("/", "layout");
  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/profile");
  revalidatePath("/checkout", "layout");
  return { ok: true };
}

export async function unlockDemoCertificateAction(registrationId: string) {
  const res = await unlockDemoCertificate(registrationId);
  if ("error" in res) {
    return { error: res.error };
  }

  revalidatePath(`/dashboard/events/${registrationId}`);
  revalidatePath("/dashboard");
  return { certificate: res.certificate };
}

const FeedbackSchema = z.object({
  registrationId: z.string().min(1),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Pilih rating bintang 1 sampai 5.")
    .max(5),
  takeaway: z
    .string()
    .trim()
    .min(25, "Ulasan minimal 25 karakter agar feedback bermanfaat.")
    .max(500),
  requested_topic: z
    .string()
    .trim()
    .min(2, "Pilih topik apa lagi yang ingin kamu pelajari.")
    .max(160),
  improvement: z.string().trim().max(500).optional(),
});

export async function submitEventFeedbackAction(input: {
  registrationId: string;
  rating: number;
  takeaway: string;
  requested_topic: string;
  improvement?: string;
}) {
  const parsed = FeedbackSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Isian feedback belum lengkap.",
    };
  }

  const res = await saveEventFeedback(parsed.data);
  if ("error" in res) {
    return { error: res.error };
  }

  revalidatePath(`/dashboard/events/${parsed.data.registrationId}`);
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  return { feedback: res.feedback, certificate: res.certificate };
}
