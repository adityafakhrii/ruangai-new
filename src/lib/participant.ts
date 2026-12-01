import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getParticipantRegistrations } from "@/lib/checkout";
import { SAMPLE_EVENTS } from "@/lib/sample-events";
import {
  DEMO_USER_ID,
  generateCertificateCode,
  generateDemoId,
  readDemoCertificates,
  readDemoFeedback,
  readDemoProfile,
  writeDemoCertificates,
  writeDemoFeedback,
  writeDemoProfile,
  type DemoProfile,
} from "@/lib/demo-store";
import type {
  CertificateRecord,
  EventFeedbackRecord,
  EventMaterialRecord,
  EventRecordingRecord,
  EventRoomData,
} from "@/types/database";

function buildDemoMaterials(eventId: string, eventTitle: string): EventMaterialRecord[] {
  return [
    {
      id: `mat-${eventId}-1`,
      event_id: eventId,
      title: `Slide & Panduan Praktik — ${eventTitle}`,
      description: "Materi utama sesi beserta kerangka prompt dan studi kasus",
      storage_path: `demo/${eventId}/slide-utama.pdf`,
      file_size_bytes: 2_450_000,
      sort_order: 1,
    },
    {
      id: `mat-${eventId}-2`,
      event_id: eventId,
      title: "Workbook Latihan & Checklist Evaluasi AI",
      description: "Lembar kerja praktik mandiri yang bisa dipakai ulang bersama tim",
      storage_path: `demo/${eventId}/workbook-latihan.pdf`,
      file_size_bytes: 1_180_000,
      sort_order: 2,
    },
  ];
}

function buildDemoRecordings(eventId: string, eventTitle: string): EventRecordingRecord[] {
  return [
    {
      id: `rec-${eventId}-1`,
      event_id: eventId,
      title: `Sesi Utama — ${eventTitle}`,
      provider: "youtube",
      raw_url: "https://www.youtube.com/watch?v=aircAruvnKk",
      embed_url: "https://www.youtube-nocookie.com/embed/aircAruvnKk?rel=0",
      duration_label: "01:42:15",
      sort_order: 1,
    },
    {
      id: `rec-${eventId}-2`,
      event_id: eventId,
      title: "Sesi Tanya Jawab & Demo Praktik Peserta",
      provider: "youtube",
      raw_url: "https://www.youtube.com/watch?v=IHZwWFHWa-w",
      embed_url: "https://www.youtube-nocookie.com/embed/IHZwWFHWa-w?rel=0",
      duration_label: "00:34:20",
      sort_order: 2,
    },
  ];
}

export async function isCertificateNameLocked(): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    const [profile, certs, feedbacks] = await Promise.all([
      readDemoProfile(),
      readDemoCertificates(),
      readDemoFeedback(),
    ]);
    if (profile.certificate_name_locked) return true;
    const feedbackRegIds = new Set(feedbacks.map((f) => f.registration_id));
    return certs.some((c) => feedbackRegIds.has(c.registration_id));
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const [{ data: certs }, feedbacks] = await Promise.all([
    supabase
      .from("certificates")
      .select("registration_id")
      .eq("user_id", user.id),
    readDemoFeedback(),
  ]);
  const feedbackRegIds = new Set(feedbacks.map((f) => f.registration_id));
  return (certs ?? []).some((c) => feedbackRegIds.has(c.registration_id));
}

export async function getParticipantProfile(): Promise<{
  profile: DemoProfile;
  isDemoMode: boolean;
  certificateNameLocked: boolean;
}> {
  if (!isSupabaseConfigured()) {
    const [profile, certificateNameLocked] = await Promise.all([
      readDemoProfile(),
      isCertificateNameLocked(),
    ]);
    return { profile, isDemoMode: true, certificateNameLocked };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      profile: {
        full_name: "Peserta RuangAI",
        certificate_name: "Peserta RuangAI",
        email: "",
        whatsapp_number: "",
        occupation: "",
        organization: "",
      },
      isDemoMode: false,
      certificateNameLocked: false,
    };
  }

  const [{ data }, certificateNameLocked] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "full_name, certificate_name, email, whatsapp_number, occupation, organization",
      )
      .eq("id", user.id)
      .single(),
    isCertificateNameLocked(),
  ]);

  return {
    profile: {
      full_name: data?.full_name ?? user.user_metadata?.full_name ?? "Peserta RuangAI",
      certificate_name:
        data?.certificate_name ?? data?.full_name ?? "Peserta RuangAI",
      email: data?.email ?? user.email ?? "",
      whatsapp_number: data?.whatsapp_number ?? "",
      occupation: data?.occupation ?? "",
      organization: data?.organization ?? "",
    },
    isDemoMode: false,
    certificateNameLocked,
  };
}

export async function saveParticipantProfile(input: {
  certificate_name: string;
  whatsapp_number: string;
  occupation: string;
  organization: string;
}): Promise<{ ok: true } | { error: string }> {
  const locked = await isCertificateNameLocked();

  if (!isSupabaseConfigured()) {
    const current = await readDemoProfile();
    if (locked && input.certificate_name.trim() !== current.certificate_name.trim()) {
      return {
        error:
          "Nama sertifikat sudah dikunci permanen karena Anda sudah pernah menerbitkan sertifikat.",
      };
    }

    const nextCertName = locked
      ? current.certificate_name
      : input.certificate_name.trim();

    await writeDemoProfile({
      ...current,
      certificate_name: nextCertName,
      whatsapp_number: input.whatsapp_number,
      occupation: input.occupation,
      organization: input.organization,
    });

    if (!locked) {
      // Sync un-opened demo certificates before first certificate generation
      const certs = await readDemoCertificates();
      if (certs.length > 0) {
        await writeDemoCertificates(
          certs.map((c) => ({ ...c, recipient_name: nextCertName })),
        );
      }
    }

    return { ok: true };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi login tidak ditemukan." };

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("certificate_name, full_name")
    .eq("id", user.id)
    .single();
  const currentCertName =
    existingProfile?.certificate_name ?? existingProfile?.full_name ?? "";

  if (locked && input.certificate_name.trim() !== currentCertName.trim()) {
    return {
      error:
        "Nama sertifikat sudah dikunci permanen karena Anda sudah pernah menerbitkan sertifikat.",
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      ...(locked ? {} : { certificate_name: input.certificate_name.trim() }),
      whatsapp_number: input.whatsapp_number || null,
      occupation: input.occupation || null,
      organization: input.organization || null,
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  return { ok: true };
}

export async function getEventRoomData(
  registrationId: string,
): Promise<EventRoomData | null> {
  const [{ registrations, isDemoMode }, { profile, certificateNameLocked }] =
    await Promise.all([
      getParticipantRegistrations(),
      getParticipantProfile(),
    ]);

  const entry = registrations.find(
    (item) => item.registration.id === registrationId,
  );
  if (!entry) return null;

  if (isDemoMode) {
    const [certs, feedbacks] = await Promise.all([
      readDemoCertificates(),
      readDemoFeedback(),
    ]);
    const cert =
      certs.find((c) => c.registration_id === entry.registration.id) ?? null;
    const feedback =
      feedbacks.find((f) => f.registration_id === entry.registration.id) ?? null;

    return {
      registration: entry.registration,
      event: {
        ...entry.event,
        status: cert ? "completed" : entry.event.status,
        meeting_url:
          entry.event.format === "online"
            ? "https://zoom.us/j/98422110482"
            : null,
        meeting_passcode:
          entry.event.format === "online" ? "RUANGAI2026" : null,
        certificate_signer_name: "Tim RuangAI by CODEPOLITAN",
        certificate_signer_role: "Program Director",
      },
      tier: entry.tier,
      order: entry.order,
      materials: entry.tier.includes_materials
        ? buildDemoMaterials(entry.event.id, entry.event.title)
        : [],
      recordings: entry.tier.includes_recording
        ? buildDemoRecordings(entry.event.id, entry.event.title)
        : [],
      certificate: cert,
      feedback,
      recipientName: profile.certificate_name,
      certificateNameLocked,
      isDemoMode: true,
    };
  }

  const supabase = await createClient();
  const [
    { data: eventSecure },
    { data: materials },
    { data: recordings },
    { data: certificate },
  ] = await Promise.all([
    supabase
      .from("events")
      .select(
        "meeting_url, meeting_passcode, certificate_signer_name, certificate_signer_role",
      )
      .eq("id", entry.event.id)
      .single(),
    entry.tier.includes_materials
      ? supabase
          .from("event_materials")
          .select("*")
          .eq("event_id", entry.event.id)
          .order("sort_order", { ascending: true })
      : Promise.resolve({ data: [] }),
    entry.tier.includes_recording
      ? supabase
          .from("event_recordings")
          .select("*")
          .eq("event_id", entry.event.id)
          .order("sort_order", { ascending: true })
      : Promise.resolve({ data: [] }),
    supabase
      .from("certificates")
      .select("*")
      .eq("registration_id", entry.registration.id)
      .maybeSingle(),
  ]);

  const feedbacks = await readDemoFeedback();
  const feedback =
    feedbacks.find((f) => f.registration_id === entry.registration.id) ?? null;

  return {
    registration: entry.registration,
    event: {
      ...entry.event,
      meeting_url: eventSecure?.meeting_url ?? null,
      meeting_passcode: eventSecure?.meeting_passcode ?? null,
      certificate_signer_name:
        eventSecure?.certificate_signer_name ?? "Tim RuangAI by CODEPOLITAN",
      certificate_signer_role:
        eventSecure?.certificate_signer_role ?? "Program Director",
    },
    tier: entry.tier,
    order: entry.order,
    materials: (materials ?? []) as EventMaterialRecord[],
    recordings: (recordings ?? []) as EventRecordingRecord[],
    certificate: (certificate ?? null) as CertificateRecord | null,
    feedback,
    recipientName: profile.certificate_name,
    certificateNameLocked,
    isDemoMode: false,
  };
}

export async function saveEventFeedback(input: {
  registrationId: string;
  rating: number;
  takeaway: string;
  improvement?: string;
}): Promise<{
  feedback: EventFeedbackRecord;
  certificate?: CertificateRecord;
} | { error: string }> {
  const existing = await readDemoFeedback();
  const record: EventFeedbackRecord = {
    registration_id: input.registrationId,
    rating: input.rating,
    takeaway: input.takeaway,
    improvement: input.improvement || undefined,
    submitted_at: new Date().toISOString(),
  };

  const filtered = existing.filter(
    (item) => item.registration_id !== input.registrationId,
  );
  await writeDemoFeedback([record, ...filtered]);

  if (!isSupabaseConfigured()) {
    const [profile, certs] = await Promise.all([
      readDemoProfile(),
      readDemoCertificates(),
    ]);
    const targetCert = certs.find(
      (c) => c.registration_id === input.registrationId,
    );
    if (targetCert) {
      const updatedCert: CertificateRecord = {
        ...targetCert,
        recipient_name: profile.certificate_name,
      };
      await Promise.all([
        writeDemoCertificates(
          certs.map((c) =>
            c.registration_id === input.registrationId ? updatedCert : c,
          ),
        ),
        writeDemoProfile({
          ...profile,
          certificate_name_locked: true,
        }),
      ]);
      return { feedback: record, certificate: updatedCert };
    }
  }

  return { feedback: record };
}

export async function unlockDemoCertificate(
  registrationId: string,
): Promise<{ certificate: CertificateRecord } | { error: string }> {
  if (isSupabaseConfigured()) {
    return {
      error: "Sertifikat diterbitkan otomatis saat admin menyelesaikan event.",
    };
  }

  const [{ registrations }, { profile }] = await Promise.all([
    getParticipantRegistrations(),
    getParticipantProfile(),
  ]);

  const entry = registrations.find(
    (item) => item.registration.id === registrationId,
  );
  if (!entry) {
    return { error: "Registrasi tidak ditemukan." };
  }

  const certs = await readDemoCertificates();
  const existing = certs.find((c) => c.registration_id === registrationId);
  if (existing) {
    return { certificate: existing };
  }

  const created: CertificateRecord = {
    id: generateDemoId(),
    certificate_code: generateCertificateCode(),
    registration_id: registrationId,
    user_id: DEMO_USER_ID,
    event_id: entry.event.id,
    recipient_name: profile.certificate_name,
    issued_at: new Date().toISOString(),
  };

  await writeDemoCertificates([created, ...certs]);
  return { certificate: created };
}

export async function verifyCertificateByCode(code: string): Promise<{
  certificate: CertificateRecord;
  eventTitle: string;
  eventFormat: "online" | "offline";
  eventStartAt: string;
  signerName: string;
  signerRole: string;
} | null> {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) return null;

  if (!isSupabaseConfigured()) {
    const certs = await readDemoCertificates();
    const cert = certs.find(
      (c) => c.certificate_code.toUpperCase() === cleanCode,
    );
    if (!cert) return null;

    const event = SAMPLE_EVENTS.find((e) => e.id === cert.event_id);
    if (!event) return null;

    return {
      certificate: cert,
      eventTitle: event.title,
      eventFormat: event.format,
      eventStartAt: event.start_at,
      signerName: "Tim RuangAI by CODEPOLITAN",
      signerRole: "Program Director",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("certificates")
    .select(
      "*, event:events(title, format, start_at, certificate_signer_name, certificate_signer_role)",
    )
    .eq("certificate_code", cleanCode)
    .maybeSingle();

  if (error || !data || !data.event) return null;

  const ev = data.event as {
    title: string;
    format: "online" | "offline";
    start_at: string;
    certificate_signer_name?: string;
    certificate_signer_role?: string;
  };

  return {
    certificate: data as unknown as CertificateRecord,
    eventTitle: ev.title,
    eventFormat: ev.format,
    eventStartAt: ev.start_at,
    signerName: ev.certificate_signer_name ?? "Tim RuangAI by CODEPOLITAN",
    signerRole: ev.certificate_signer_role ?? "Program Director",
  };
}
