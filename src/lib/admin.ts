import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SAMPLE_EVENTS } from "@/lib/sample-events";
import {
  readDemoCertificates,
  readDemoOrders,
  readDemoProfile,
  readDemoRegistrations,
  type DemoAiSurvey,
} from "@/lib/demo-store";
import type {
  EventMaterialRecord,
  EventRecord,
  EventRecordingRecord,
  OrderRecord,
  RegistrationRecord,
} from "@/types/database";

const ADMIN_EVENTS_COOKIE = "ruangai_mvp_admin_events";
const ADMIN_ASSETS_COOKIE = "ruangai_mvp_admin_assets";
const ADMIN_CHECKINS_COOKIE = "ruangai_mvp_admin_checkins";

export interface AdminEventExtended extends EventRecord {
  meeting_url?: string | null;
  meeting_passcode?: string | null;
  certificate_signer_name?: string;
  certificate_signer_role?: string;
}

export interface AdminAssetOverride {
  materials: EventMaterialRecord[];
  recordings: EventRecordingRecord[];
}

export interface AdminRegistrantRow {
  registration: RegistrationRecord;
  participantName: string;
  participantEmail: string;
  eventTitle: string;
  eventFormat: "online" | "offline";
  eventCategory: string;
  tierName: string;
  amountPaid: number;
  invoiceNumber: string;
}

export interface AdminOrderRow {
  order: OrderRecord;
  participantName: string;
  participantEmail: string;
  eventTitle: string;
  eventFormat: "online" | "offline";
  eventCategory: string;
  tierName: string;
}

export interface AdminParticipantRecord {
  key: string;
  name: string;
  email: string;
  whatsapp: string;
  occupation: string;
  city: string;
  organization: string;
  referralSource: string;
  aiSurvey?: DemoAiSurvey;
  joinedAt: string;
  totalEvents: number;
  totalSpent: number;
  registrations: AdminRegistrantRow[];
}

export interface CompletedEventMissingAssets {
  eventId: string;
  title: string;
  endAt: string;
  missing: Array<"rekaman" | "materi PDF" | "prompt">;
}

// Seed realistic baseline transactions so Admin Finance & Reports look real on day zero in local preview
const BASELINE_DEMO_TRANSACTIONS: Array<{
  id: string;
  invoice: string;
  ticket: string;
  name: string;
  email: string;
  whatsapp: string;
  occupation: string;
  city: string;
  organization: string;
  referralSource: string;
  aiSurvey: DemoAiSurvey;
  eventId: string;
  tierId: string;
  unitPrice: number;
  discount: number;
  method: string;
  status: "paid" | "pending" | "failed" | "expired";
  daysAgo: number;
  checkedIn: boolean;
}> = [
  {
    id: "base-ord-1",
    invoice: "INV-RAI-20261120-A1B2C3",
    ticket: "RAI-2026-K91M2A",
    name: "Rina Wulandari",
    email: "rina.wulandari@example.com",
    whatsapp: "081234510011",
    occupation: "Guru / Dosen / Pendidik",
    city: "Yogyakarta",
    organization: "SMA Negeri 3 Yogyakarta",
    referralSource: "Instagram RuangAI / CODEPOLITAN",
    aiSurvey: {
      frequency: "Masih baru atau baru sesekali mencoba",
      goal: "Membantu kerja, usaha, atau aktivitas mengajar",
      priority_topic: "Tulis prompt, konten, dan rapikan dokumen harian",
      submitted_at: "2026-11-20T09:00:00.000Z",
    },
    eventId: "11111111-1111-4111-8111-111111111101",
    tierId: "tier-101-reguler",
    unitPrice: 79000,
    discount: 0,
    method: "qris",
    status: "paid",
    daysAgo: 9,
    checkedIn: false,
  },
  {
    id: "base-ord-2",
    invoice: "INV-RAI-20261122-D4E5F6",
    ticket: "RAI-2026-P42L8X",
    name: "Bagas Pradipta",
    email: "bagas.pradipta@example.com",
    whatsapp: "081322114455",
    occupation: "Software Engineer / Developer",
    city: "Bandung",
    organization: "Nusantara Digital Labs",
    referralSource: "Rekomendasi Teman / Keluarga / Rekan Kerja",
    aiSurvey: {
      frequency: "Sudah rutin memakai untuk kerja atau belajar",
      goal: "Membantu kerja, usaha, atau aktivitas mengajar",
      priority_topic: "Buat aplikasi (vibe coding) atau otomasi kerja",
      submitted_at: "2026-11-22T10:15:00.000Z",
    },
    eventId: "11111111-1111-4111-8111-111111111103",
    tierId: "tier-103-early",
    unitPrice: 249000,
    discount: 49800,
    method: "va_bca",
    status: "paid",
    daysAgo: 7,
    checkedIn: true,
  },
  {
    id: "base-ord-3",
    invoice: "INV-RAI-20261124-G7H8I9",
    ticket: "RAI-2026-M73Q1Z",
    name: "Dewi Kartika",
    email: "dewi.kartika@example.com",
    whatsapp: "085611223344",
    occupation: "Karyawan Swasta / Operasional / HR",
    city: "Jakarta",
    organization: "PT Sinar Karya Bersama",
    referralSource: "Grup WhatsApp / Komunitas / Telegram",
    aiSurvey: {
      frequency: "Masih baru atau baru sesekali mencoba",
      goal: "Kenal AI dari dasar biar makin paham teknologi",
      priority_topic: "Tulis prompt, konten, dan rapikan dokumen harian",
      submitted_at: "2026-11-24T13:30:00.000Z",
    },
    eventId: "11111111-1111-4111-8111-111111111102",
    tierId: "tier-102-reguler",
    unitPrice: 145000,
    discount: 0,
    method: "va_mandiri",
    status: "paid",
    daysAgo: 5,
    checkedIn: false,
  },
  {
    id: "base-ord-4",
    invoice: "INV-RAI-20261126-J1K2L3",
    ticket: "RAI-2026-T88W4C",
    name: "Hendri Wijaya",
    email: "hendri.wijaya@example.com",
    whatsapp: "081988776655",
    occupation: "Pelaku Usaha / UMKM / Founder",
    city: "Bandung",
    organization: "Kopi & Roti Wijaya",
    referralSource: "Instagram RuangAI / CODEPOLITAN",
    aiSurvey: {
      frequency: "Masih baru atau baru sesekali mencoba",
      goal: "Membantu kerja, usaha, atau aktivitas mengajar",
      priority_topic: "Tulis prompt, konten, dan rapikan dokumen harian",
      submitted_at: "2026-11-26T08:45:00.000Z",
    },
    eventId: "11111111-1111-4111-8111-111111111105",
    tierId: "tier-105-reguler",
    unitPrice: 199000,
    discount: 25000,
    method: "ewallet_gopay",
    status: "paid",
    daysAgo: 3,
    checkedIn: false,
  },
  {
    id: "base-ord-5",
    invoice: "INV-RAI-20261128-M4N5O6",
    ticket: "RAI-2026-V51N9R",
    name: "Siti Rahmawati",
    email: "siti.rahma@example.com",
    whatsapp: "082144556677",
    occupation: "Content Creator & Digital Marketer",
    city: "Surabaya",
    organization: "Studio Kreatif Rahma",
    referralSource: "TikTok / YouTube",
    aiSurvey: {
      frequency: "Sudah rutin memakai untuk kerja atau belajar",
      goal: "Membantu kerja, usaha, atau aktivitas mengajar",
      priority_topic: "Tulis prompt, konten, dan rapikan dokumen harian",
      submitted_at: "2026-11-28T15:20:00.000Z",
    },
    eventId: "11111111-1111-4111-8111-111111111104",
    tierId: "tier-104-premium",
    unitPrice: 49000,
    discount: 0,
    method: "qris",
    status: "paid",
    daysAgo: 2,
    checkedIn: false,
  },
  {
    id: "base-ord-6",
    invoice: "INV-RAI-20261129-P7Q8R9",
    ticket: "",
    name: "Andi Saputra",
    email: "andi.saputra@example.com",
    whatsapp: "081299001122",
    occupation: "Mahasiswa / Pelajar",
    city: "Jakarta",
    organization: "Universitas Indonesia",
    referralSource: "Pencarian Google",
    aiSurvey: {
      frequency: "Sudah rutin memakai untuk kerja atau belajar",
      goal: "Kenal AI dari dasar biar makin paham teknologi",
      priority_topic: "Buat aplikasi (vibe coding) atau otomasi kerja",
      submitted_at: "2026-11-29T11:00:00.000Z",
    },
    eventId: "11111111-1111-4111-8111-111111111103",
    tierId: "tier-103-reguler",
    unitPrice: 299000,
    discount: 0,
    method: "va_bni",
    status: "expired",
    daysAgo: 1,
    checkedIn: false,
  },
];

export function applyAutoCompletedStatus<T extends EventRecord>(event: T): T {
  if (
    event.status === "published" &&
    new Date(event.end_at).getTime() <= Date.now()
  ) {
    return {
      ...event,
      status: "completed",
      completed_at: event.completed_at ?? event.end_at,
    };
  }
  return event;
}

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const ADMIN_STORE_FILE = path.join(os.tmpdir(), "ruangai-demo-admin-store.json");

interface LocalDemoAdminStore {
  events?: AdminEventExtended[];
  assets?: Record<string, AdminAssetOverride>;
  deletedEventIds?: string[];
}

async function readLocalAdminStore(): Promise<LocalDemoAdminStore> {
  try {
    const raw = await fs.readFile(ADMIN_STORE_FILE, "utf8");
    return safeJsonParse<LocalDemoAdminStore>(raw, {});
  } catch {
    return {};
  }
}

async function writeLocalAdminStore(
  patch: Partial<LocalDemoAdminStore>,
): Promise<boolean> {
  try {
    const current = await readLocalAdminStore();
    const next: LocalDemoAdminStore = { ...current, ...patch };
    await fs.writeFile(ADMIN_STORE_FILE, JSON.stringify(next), "utf8");
    return true;
  } catch {
    return false;
  }
}

export async function clearDemoAdminStore(): Promise<void> {
  try {
    await fs.rm(ADMIN_STORE_FILE, { force: true });
  } catch {
    // ignore if file does not exist
  }
}

export async function readDemoDeletedEventIds(): Promise<string[]> {
  const fileStore = await readLocalAdminStore();
  return Array.isArray(fileStore.deletedEventIds)
    ? fileStore.deletedEventIds
    : [];
}

export async function markDemoEventDeleted(eventId: string): Promise<void> {
  const current = await readLocalAdminStore();
  const prevDeleted = Array.isArray(current.deletedEventIds)
    ? current.deletedEventIds
    : [];
  const deletedEventIds = prevDeleted.includes(eventId)
    ? prevDeleted
    : [...prevDeleted, eventId];
  const events = Array.isArray(current.events)
    ? current.events.filter((e) => e.id !== eventId)
    : undefined;
  const assets =
    current.assets && typeof current.assets === "object"
      ? Object.fromEntries(
          Object.entries(current.assets).filter(([key]) => key !== eventId),
        )
      : undefined;

  await writeLocalAdminStore({
    deletedEventIds,
    ...(events !== undefined ? { events } : {}),
    ...(assets !== undefined ? { assets } : {}),
  });
}

export async function readDemoAdminEvents(): Promise<AdminEventExtended[]> {
  const fileStore = await readLocalAdminStore();
  if (Array.isArray(fileStore.events)) {
    return fileStore.events;
  }
  const store = await cookies();
  return safeJsonParse<AdminEventExtended[]>(
    store.get(ADMIN_EVENTS_COOKIE)?.value,
    [],
  );
}

export async function writeDemoAdminEvents(
  events: AdminEventExtended[],
): Promise<void> {
  const sliced = events.slice(0, 30);
  const wroteFile = await writeLocalAdminStore({ events: sliced });
  if (!wroteFile) {
    const store = await cookies();
    store.set(ADMIN_EVENTS_COOKIE, JSON.stringify(sliced.slice(0, 4)), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
  }
}

export async function readDemoAdminAssets(): Promise<
  Record<string, AdminAssetOverride>
> {
  const fileStore = await readLocalAdminStore();
  if (fileStore.assets && typeof fileStore.assets === "object") {
    return fileStore.assets;
  }
  const store = await cookies();
  return safeJsonParse<Record<string, AdminAssetOverride>>(
    store.get(ADMIN_ASSETS_COOKIE)?.value,
    {},
  );
}

export async function writeDemoAdminAssets(
  assets: Record<string, AdminAssetOverride>,
): Promise<void> {
  const wroteFile = await writeLocalAdminStore({ assets });
  if (!wroteFile) {
    const store = await cookies();
    store.set(ADMIN_ASSETS_COOKIE, JSON.stringify(assets), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
  }
}

export async function readDemoCheckins(): Promise<Record<string, string | null>> {
  const store = await cookies();
  return safeJsonParse<Record<string, string | null>>(
    store.get(ADMIN_CHECKINS_COOKIE)?.value,
    {},
  );
}

export async function writeDemoCheckins(
  map: Record<string, string | null>,
): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_CHECKINS_COOKIE, JSON.stringify(map), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function getAllAdminEvents(): Promise<AdminEventExtended[]> {
  if (!isSupabaseConfigured()) {
    const [customEvents, deletedIds] = await Promise.all([
      readDemoAdminEvents(),
      readDemoDeletedEventIds(),
    ]);
    const deletedSet = new Set(deletedIds);
    const byId = new Map<string, AdminEventExtended>();

    for (const ev of SAMPLE_EVENTS) {
      if (deletedSet.has(ev.id)) continue;
      byId.set(ev.id, {
        ...ev,
        meeting_url:
          ev.format === "online" ? "https://zoom.us/j/98422110482" : null,
        meeting_passcode: ev.format === "online" ? "RUANGAI2026" : null,
        certificate_signer_name: "Tim RuangAI by CODEPOLITAN",
        certificate_signer_role: "Program Director",
      });
    }
    for (const ev of customEvents) {
      if (deletedSet.has(ev.id)) continue;
      byId.set(ev.id, ev);
    }

    const nowMs = Date.now();
    return Array.from(byId.values())
      .filter((ev) => ev.category !== "ai_update")
      .map((ev) => applyAutoCompletedStatus(ev))
      .sort((a, b) => {
        const aTime = new Date(a.start_at).getTime();
        const bTime = new Date(b.start_at).getTime();
        const aUpcoming = aTime >= nowMs && a.status !== "completed" && a.status !== "archived";
        const bUpcoming = bTime >= nowMs && b.status !== "completed" && b.status !== "archived";
        if (aUpcoming && !bUpcoming) return -1;
        if (!aUpcoming && bUpcoming) return 1;
        if (aUpcoming && bUpcoming) return aTime - bTime;
        return bTime - aTime;
      });
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("*, tiers:event_tiers(*)")
    .order("created_at", { ascending: false });

  return ((data ?? []) as unknown as AdminEventExtended[])
    .filter((ev) => ev.category !== "ai_update")
    .map((ev) => applyAutoCompletedStatus(ev));
}

export async function getAdminEventDetail(id: string): Promise<{
  event: AdminEventExtended;
  materials: EventMaterialRecord[];
  recordings: EventRecordingRecord[];
  confirmedCount: number;
  certificatesCount: number;
} | null> {
  const all = await getAllAdminEvents();
  const event = all.find((e) => e.id === id);
  if (!event) return null;

  if (!isSupabaseConfigured()) {
    const [assetsMap, regs, certs] = await Promise.all([
      readDemoAdminAssets(),
      getAdminRegistrants(),
      readDemoCertificates(),
    ]);

    const override = assetsMap[event.id];
    const isSampleEvent = SAMPLE_EVENTS.some((s) => s.id === event.id);
    const materials: EventMaterialRecord[] =
      override?.materials ??
      (isSampleEvent
        ? [
            {
              id: `mat-${event.id}-1`,
              event_id: event.id,
              title: `Slide & Panduan Praktik — ${event.title}`,
              description: "Materi utama sesi beserta contoh prompt",
              storage_path: `demo/${event.id}/slide-utama.pdf`,
              file_size_bytes: 2_450_000,
              sort_order: 1,
            },
          ]
        : []);
    const recordings: EventRecordingRecord[] =
      override?.recordings ??
      (isSampleEvent && event.status === "completed"
        ? []
        : []);

    const confirmedCount = regs.filter(
      (r) => r.registration.event_id === event.id,
    ).length;
    const certificatesCount = certs.filter((c) => c.event_id === event.id).length;

    return { event, materials, recordings, confirmedCount, certificatesCount };
  }

  const supabase = await createClient();
  const [{ data: materials }, { data: recordings }, { count: confirmedCount }, { count: certificatesCount }] =
    await Promise.all([
      supabase
        .from("event_materials")
        .select("*")
        .eq("event_id", id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("event_recordings")
        .select("*")
        .eq("event_id", id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("registrations")
        .select("*", { count: "exact", head: true })
        .eq("event_id", id)
        .eq("status", "confirmed"),
      supabase
        .from("certificates")
        .select("*", { count: "exact", head: true })
        .eq("event_id", id),
    ]);

  return {
    event,
    materials: (materials ?? []) as EventMaterialRecord[],
    recordings: (recordings ?? []) as EventRecordingRecord[],
    confirmedCount: confirmedCount ?? 0,
    certificatesCount: certificatesCount ?? 0,
  };
}

export async function getAdminOrders(): Promise<AdminOrderRow[]> {
  if (!isSupabaseConfigured()) {
    const [events, userOrders, profile] = await Promise.all([
      getAllAdminEvents(),
      readDemoOrders(),
      readDemoProfile(),
    ]);

    const eventById = new Map(events.map((e) => [e.id, e]));
    const rows: AdminOrderRow[] = [];

    for (const o of userOrders) {
      const ev = eventById.get(o.event_id);
      const tier = ev?.tiers?.find((t) => t.id === o.tier_id);
      rows.push({
        order: o,
        participantName: profile.certificate_name || profile.full_name,
        participantEmail: profile.email,
        eventTitle: ev?.title ?? "Event RuangAI",
        eventFormat: ev?.format ?? "online",
        eventCategory: ev?.category ?? "webinar",
        tierName: tier?.name ?? "Reguler",
      });
    }

    for (const base of BASELINE_DEMO_TRANSACTIONS) {
      const ev = eventById.get(base.eventId);
      const tier = ev?.tiers?.find((t) => t.id === base.tierId);
      const createdIso = new Date(
        Date.now() - base.daysAgo * 86_400_000,
      ).toISOString();

      rows.push({
        order: {
          id: base.id,
          invoice_number: base.invoice,
          user_id: base.id,
          event_id: base.eventId,
          tier_id: base.tierId,
          unit_price: base.unitPrice,
          discount_amount: base.discount,
          total_amount: Math.max(0, base.unitPrice - base.discount),
          voucher_code: base.discount > 0 ? "RUANGAI20" : null,
          payment_provider: "simulated",
          payment_method: base.method,
          provider_reference: `SIM-${base.invoice}`,
          status: base.status,
          expires_at: createdIso,
          paid_at: base.status === "paid" ? createdIso : null,
          created_at: createdIso,
        },
        participantName: base.name,
        participantEmail: base.email,
        eventTitle: ev?.title ?? "Event RuangAI",
        eventFormat: ev?.format ?? "online",
        eventCategory: ev?.category ?? "webinar",
        tierName: tier?.name ?? "Reguler",
      });
    }

    return rows.sort(
      (a, b) =>
        new Date(b.order.created_at).getTime() -
        new Date(a.order.created_at).getTime(),
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select(
      "*, profile:profiles(full_name, certificate_name, email), event:events(title, format, category), tier:event_tiers(name)",
    )
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => ({
    order: row as unknown as OrderRecord,
    participantName:
      row.profile?.certificate_name || row.profile?.full_name || "Peserta",
    participantEmail: row.profile?.email ?? "",
    eventTitle: row.event?.title ?? "Event RuangAI",
    eventFormat: (row.event?.format as "online" | "offline") ?? "online",
    eventCategory: row.event?.category ?? "webinar",
    tierName: row.tier?.name ?? "Reguler",
  }));
}

export async function getAdminRegistrants(): Promise<AdminRegistrantRow[]> {
  if (!isSupabaseConfigured()) {
    const [events, userRegs, userOrders, profile, checkins] = await Promise.all([
      getAllAdminEvents(),
      readDemoRegistrations(),
      readDemoOrders(),
      readDemoProfile(),
      readDemoCheckins(),
    ]);

    const eventById = new Map(events.map((e) => [e.id, e]));
    const orderById = new Map(userOrders.map((o) => [o.id, o]));
    const rows: AdminRegistrantRow[] = [];

    for (const reg of userRegs) {
      const ev = eventById.get(reg.event_id);
      const tier = ev?.tiers?.find((t) => t.id === reg.tier_id);
      const order = orderById.get(reg.order_id);
      const overrideCheckin =
        reg.id in checkins ? checkins[reg.id] : reg.checked_in_at;

      rows.push({
        registration: { ...reg, checked_in_at: overrideCheckin },
        participantName: profile.certificate_name || profile.full_name,
        participantEmail: profile.email,
        eventTitle: ev?.title ?? "Event RuangAI",
        eventFormat: ev?.format ?? "online",
        eventCategory: ev?.category ?? "webinar",
        tierName: tier?.name ?? "Reguler",
        amountPaid: order?.total_amount ?? tier?.price ?? 0,
        invoiceNumber: order?.invoice_number ?? "-",
      });
    }

    for (const base of BASELINE_DEMO_TRANSACTIONS.filter(
      (b) => b.status === "paid",
    )) {
      const ev = eventById.get(base.eventId);
      const tier = ev?.tiers?.find((t) => t.id === base.tierId);
      const createdIso = new Date(
        Date.now() - base.daysAgo * 86_400_000,
      ).toISOString();
      const regId = `reg-${base.id}`;
      const overrideCheckin =
        regId in checkins
          ? checkins[regId]
          : base.checkedIn
            ? createdIso
            : null;

      rows.push({
        registration: {
          id: regId,
          ticket_code: base.ticket,
          user_id: base.id,
          event_id: base.eventId,
          tier_id: base.tierId,
          order_id: base.id,
          status: "confirmed",
          checked_in_at: overrideCheckin,
          created_at: createdIso,
        },
        participantName: base.name,
        participantEmail: base.email,
        eventTitle: ev?.title ?? "Event RuangAI",
        eventFormat: ev?.format ?? "online",
        eventCategory: ev?.category ?? "webinar",
        tierName: tier?.name ?? "Reguler",
        amountPaid: Math.max(0, base.unitPrice - base.discount),
        invoiceNumber: base.invoice,
      });
    }

    return rows.sort(
      (a, b) =>
        new Date(b.registration.created_at).getTime() -
        new Date(a.registration.created_at).getTime(),
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("registrations")
    .select(
      "*, profile:profiles(full_name, certificate_name, email), event:events(title, format, category), tier:event_tiers(name), order:orders(total_amount, invoice_number)",
    )
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => ({
    registration: row as unknown as RegistrationRecord,
    participantName:
      row.profile?.certificate_name || row.profile?.full_name || "Peserta",
    participantEmail: row.profile?.email ?? "",
    eventTitle: row.event?.title ?? "Event RuangAI",
    eventFormat: (row.event?.format as "online" | "offline") ?? "online",
    eventCategory: row.event?.category ?? "webinar",
    tierName: row.tier?.name ?? "Reguler",
    amountPaid: row.order?.total_amount ?? 0,
    invoiceNumber: row.order?.invoice_number ?? "-",
  }));
}

export async function getAdminAnalyticsSummary() {
  const [events, orders, registrants] = await Promise.all([
    getAllAdminEvents(),
    getAdminOrders(),
    getAdminRegistrants(),
  ]);

  const paidOrders = orders.filter((o) => o.order.status === "paid");
  const pendingOrders = orders.filter((o) => o.order.status === "pending");
  const failedOrExpired = orders.filter(
    (o) => o.order.status === "failed" || o.order.status === "expired",
  );

  const grossRevenue = paidOrders.reduce(
    (sum, o) => sum + o.order.unit_price,
    0,
  );
  const totalDiscount = paidOrders.reduce(
    (sum, o) => sum + o.order.discount_amount,
    0,
  );
  const netRevenue = paidOrders.reduce(
    (sum, o) => sum + o.order.total_amount,
    0,
  );
  const pendingValue = pendingOrders.reduce(
    (sum, o) => sum + o.order.total_amount,
    0,
  );

  const conversionRate =
    orders.length > 0 ? Math.round((paidOrders.length / orders.length) * 100) : 0;

  const activeEventsCount = events.filter(
    (e) => e.status === "published",
  ).length;
  const onlineEventsCount = events.filter((e) => e.format === "online").length;
  const offlineEventsCount = events.filter((e) => e.format === "offline").length;

  // Revenue breakdown per event
  const revenueByEvent = events.map((ev) => {
    const evPaid = paidOrders.filter((o) => o.order.event_id === ev.id);
    const totalQuota = (ev.tiers ?? []).reduce((s, t) => s + t.quota, 0);
    return {
      eventId: ev.id,
      title: ev.title,
      format: ev.format,
      category: ev.category,
      status: ev.status,
      ticketsSold: evPaid.length,
      totalQuota,
      gross: evPaid.reduce((s, o) => s + o.order.unit_price, 0),
      discount: evPaid.reduce((s, o) => s + o.order.discount_amount, 0),
      net: evPaid.reduce((s, o) => s + o.order.total_amount, 0),
    };
  });

  // Daily trend over last 10 days for crisp primary chart
  const dailyTrend: Array<{ label: string; revenue: number; orders: number }> = [];
  for (let i = 9; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86_400_000);
    const dayKey = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(d);

    const matching = paidOrders.filter(
      (o) => (o.order.paid_at ?? o.order.created_at).slice(0, 10) === dayKey,
    );
    dailyTrend.push({
      label,
      revenue: matching.reduce((s, o) => s + o.order.total_amount, 0),
      orders: matching.length,
    });
  }

  // Format split (Online vs Offline)
  const formatSplit = (["online", "offline"] as const).map((fmt) => {
    const fmtPaid = paidOrders.filter((o) => o.eventFormat === fmt);
    return {
      format: fmt,
      eventsCount: events.filter((e) => e.format === fmt).length,
      registrantsCount: fmtPaid.length,
      revenue: fmtPaid.reduce((s, o) => s + o.order.total_amount, 0),
    };
  });

  // Category performance
  const categorySplit = (["webinar", "workshop"] as const).map((cat) => {
    const matchesCat = (value: string) =>
      cat === "webinar"
        ? value === "webinar" || value === "ai_update"
        : value === "workshop" || value === "bootcamp";
    const catPaid = paidOrders.filter((o) => matchesCat(o.eventCategory));
    return {
      category: cat,
      eventsCount: events.filter((e) => matchesCat(e.category)).length,
      registrantsCount: catPaid.length,
      revenue: catPaid.reduce((s, o) => s + o.order.total_amount, 0),
    };
  });

  return {
    events,
    orders,
    registrants,
    kpis: {
      grossRevenue,
      totalDiscount,
      netRevenue,
      pendingValue,
      totalOrders: orders.length,
      paidCount: paidOrders.length,
      pendingCount: pendingOrders.length,
      failedOrExpiredCount: failedOrExpired.length,
      totalRegistrants: registrants.length,
      conversionRate,
      activeEventsCount,
      onlineEventsCount,
      offlineEventsCount,
    },
    revenueByEvent,
    dailyTrend,
    formatSplit,
    categorySplit,
  };
}

export async function getCompletedEventsMissingAssets(): Promise<
  CompletedEventMissingAssets[]
> {
  const events = await getAllAdminEvents();
  const completed = events.filter((ev) => ev.status === "completed");
  if (completed.length === 0) return [];

  if (!isSupabaseConfigured()) {
    const assetsMap = await readDemoAdminAssets();
    const alerts: CompletedEventMissingAssets[] = [];

    for (const ev of completed) {
      const override = assetsMap[ev.id];
      const isSample = SAMPLE_EVENTS.some((s) => s.id === ev.id);
      const hasMaterials = override
        ? override.materials.length > 0
        : isSample;
      const hasRecordings = override ? override.recordings.length > 0 : false;
      const hasPrompts = (ev.prompts ?? []).length > 0;

      const missing: Array<"rekaman" | "materi PDF" | "prompt"> = [];
      if (!hasRecordings) missing.push("rekaman");
      if (!hasMaterials) missing.push("materi PDF");
      if (!hasPrompts) missing.push("prompt");

      if (missing.length > 0) {
        alerts.push({
          eventId: ev.id,
          title: ev.title,
          endAt: ev.end_at,
          missing,
        });
      }
    }
    return alerts;
  }

  const supabase = await createClient();
  const ids = completed.map((e) => e.id);
  const [{ data: mats }, { data: recs }] = await Promise.all([
    supabase.from("event_materials").select("event_id").in("event_id", ids),
    supabase.from("event_recordings").select("event_id").in("event_id", ids),
  ]);

  const matSet = new Set((mats ?? []).map((m) => String(m.event_id)));
  const recSet = new Set((recs ?? []).map((r) => String(r.event_id)));

  const alerts: CompletedEventMissingAssets[] = [];
  for (const ev of completed) {
    const missing: Array<"rekaman" | "materi PDF" | "prompt"> = [];
    if (!recSet.has(ev.id)) missing.push("rekaman");
    if (!matSet.has(ev.id)) missing.push("materi PDF");
    if ((ev.prompts ?? []).length === 0) missing.push("prompt");
    if (missing.length > 0) {
      alerts.push({
        eventId: ev.id,
        title: ev.title,
        endAt: ev.end_at,
        missing,
      });
    }
  }
  return alerts;
}

export async function getAdminParticipantsDatabase(): Promise<
  AdminParticipantRecord[]
> {
  const registrants = await getAdminRegistrants();
  const byEmail = new Map<string, AdminParticipantRecord>();

  if (!isSupabaseConfigured()) {
    const profile = await readDemoProfile();

    // Seed baseline metadata map by email
    const baselineMeta = new Map(
      BASELINE_DEMO_TRANSACTIONS.map((b) => [b.email.toLowerCase(), b]),
    );

    for (const row of registrants) {
      const emailKey = (row.participantEmail || row.participantName)
        .trim()
        .toLowerCase();
      const existing = byEmail.get(emailKey);
      const isDemoSelf =
        profile.email && emailKey === profile.email.trim().toLowerCase();
      const base = baselineMeta.get(emailKey);

      if (!existing) {
        byEmail.set(emailKey, {
          key: encodeURIComponent(emailKey),
          name: row.participantName,
          email: row.participantEmail,
          whatsapp: isDemoSelf
            ? profile.whatsapp_number || "-"
            : (base?.whatsapp ?? "-"),
          occupation: isDemoSelf
            ? profile.occupation || "Belum diisi"
            : (base?.occupation ?? "Belum diisi"),
          city: isDemoSelf
            ? profile.city || "Belum diisi"
            : (base?.city ?? "Belum diisi"),
          organization: isDemoSelf
            ? profile.organization || "-"
            : (base?.organization ?? "-"),
          referralSource: isDemoSelf
            ? profile.referral_source || "Belum diisi"
            : (base?.referralSource ?? "Belum diisi"),
          aiSurvey: isDemoSelf ? profile.ai_survey : base?.aiSurvey,
          joinedAt: row.registration.created_at,
          totalEvents: 1,
          totalSpent: row.amountPaid,
          registrations: [row],
        });
      } else {
        existing.totalEvents += 1;
        existing.totalSpent += row.amountPaid;
        existing.registrations.push(row);
        if (
          new Date(row.registration.created_at).getTime() >
          new Date(existing.joinedAt).getTime()
        ) {
          existing.joinedAt = row.registration.created_at;
        }
      }
    }

    // Ensure the demo user appears in database if onboarding was completed even with 0 events
    const selfKey = profile.email.trim().toLowerCase();
    if (profile.onboarding_completed && selfKey && !byEmail.has(selfKey)) {
      byEmail.set(selfKey, {
        key: encodeURIComponent(selfKey),
        name: profile.certificate_name || profile.full_name,
        email: profile.email,
        whatsapp: profile.whatsapp_number || "-",
        occupation: profile.occupation || "Belum diisi",
        city: profile.city || "Belum diisi",
        organization: profile.organization || "-",
        referralSource: profile.referral_source || "Belum diisi",
        aiSurvey: profile.ai_survey,
        joinedAt: profile.ai_survey?.submitted_at ?? new Date().toISOString(),
        totalEvents: 0,
        totalSpent: 0,
        registrations: [],
      });
    }

    return Array.from(byEmail.values()).sort(
      (a, b) =>
        new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime(),
    );
  }

  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  const regByEmail = new Map<string, AdminRegistrantRow[]>();
  for (const row of registrants) {
    const emailKey = row.participantEmail.trim().toLowerCase();
    const list = regByEmail.get(emailKey) ?? [];
    list.push(row);
    regByEmail.set(emailKey, list);
  }

  for (const p of profiles ?? []) {
    const emailKey = String(p.email ?? "").trim().toLowerCase();
    if (!emailKey) continue;
    const regs = regByEmail.get(emailKey) ?? [];
    byEmail.set(emailKey, {
      key: encodeURIComponent(emailKey),
      name: String(p.certificate_name || p.full_name || "Peserta"),
      email: String(p.email ?? ""),
      whatsapp: String(p.whatsapp_number || "-"),
      occupation: String(p.occupation || "Belum diisi"),
      city: String(p.city || "Belum diisi"),
      organization: String(p.organization || "-"),
      referralSource: String(p.referral_source || "Belum diisi"),
      aiSurvey: (p.ai_survey as DemoAiSurvey | null) ?? undefined,
      joinedAt: String(p.created_at ?? new Date().toISOString()),
      totalEvents: regs.length,
      totalSpent: regs.reduce((sum, r) => sum + r.amountPaid, 0),
      registrations: regs,
    });
  }

  return Array.from(byEmail.values()).sort(
    (a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime(),
  );
}

export interface AdminEventParticipantRow {
  registrationId: string;
  participantKey: string;
  name: string;
  email: string;
  whatsapp: string;
  occupation: string;
  city: string;
  organization: string;
  tierName: string;
  amountPaid: number;
  registeredAt: string;
}

export async function getAdminParticipantByKey(
  rawKey: string,
): Promise<AdminParticipantRecord | null> {
  const decoded = decodeURIComponent(rawKey).trim().toLowerCase();
  const all = await getAdminParticipantsDatabase();
  return (
    all.find(
      (p) =>
        p.email.trim().toLowerCase() === decoded ||
        p.key.toLowerCase() === rawKey.toLowerCase(),
    ) ?? null
  );
}

export async function getAdminEventParticipants(eventId: string): Promise<{
  event: AdminEventExtended;
  participants: AdminEventParticipantRow[];
} | null> {
  const [events, allParticipants] = await Promise.all([
    getAllAdminEvents(),
    getAdminParticipantsDatabase(),
  ]);
  const event = events.find((e) => e.id === eventId);
  if (!event) return null;

  const rows: AdminEventParticipantRow[] = [];
  for (const p of allParticipants) {
    for (const reg of p.registrations) {
      if (reg.registration.event_id === eventId) {
        rows.push({
          registrationId: reg.registration.id,
          participantKey: p.key,
          name: p.name,
          email: p.email,
          whatsapp: p.whatsapp,
          occupation: p.occupation,
          city: p.city,
          organization: p.organization,
          tierName: reg.tierName,
          amountPaid: reg.amountPaid,
          registeredAt: reg.registration.created_at,
        });
      }
    }
  }

  rows.sort(
    (a, b) =>
      new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime(),
  );

  return { event, participants: rows };
}
