import type { Metadata } from "next";
import Link from "next/link";
import { getParticipantRegistrations } from "@/lib/checkout";
import { getParticipantAiUpdateHistory } from "@/lib/ai-updates";
import { readDemoCertificates } from "@/lib/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { ParticipantEventsBoard } from "@/components/dashboard/ParticipantEventsBoard";
import { WhatsAppChannelBanner } from "@/components/public/WhatsAppChannelBanner";

export const metadata: Metadata = {
  title: "Event Saya | Dashboard Peserta",
  description:
    "Kelola keikutsertaan event RuangAI, unduh materi PDF, tonton rekaman video, dan ambil sertifikat partisipasi.",
};

async function getCertificateRegistrationIds(
  isDemoMode: boolean,
): Promise<Set<string>> {
  if (isDemoMode || !isSupabaseConfigured()) {
    const certs = await readDemoCertificates();
    return new Set(certs.map((c) => c.registration_id));
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Set();

  const { data } = await supabase
    .from("certificates")
    .select("registration_id")
    .eq("user_id", user.id);

  return new Set((data ?? []).map((row) => row.registration_id));
}

export default async function ParticipantDashboardPage() {
  const [{ registrations, pendingOrders, isDemoMode }, aiUpdateHistory] =
    await Promise.all([
      getParticipantRegistrations(),
      getParticipantAiUpdateHistory(),
    ]);
  const certRegIds = await getCertificateRegistrationIds(isDemoMode);

  const enrichedRegs = registrations.map((r) => ({
    registration: r.registration,
    event: r.event,
    tier: r.tier,
    hasCertificate:
      certRegIds.has(r.registration.id) || r.event.status === "completed",
  }));

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Event saya
          </h1>
          <p className="mt-1.5 text-sm text-slate-body">
            Kelola tiket event online dan tatap muka, masukkan kode akses event, dan buka ruang belajar.
          </p>
        </div>
        <Link
          href="/events"
          className="inline-flex min-h-11 shrink-0 whitespace-nowrap items-center justify-center rounded-full bg-cerulean-deep px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
        >
          Cari event lainnya
        </Link>
      </div>

      <div className="mt-5">
        <WhatsAppChannelBanner compact />
      </div>

      <ParticipantEventsBoard
        registrations={enrichedRegs}
        pendingOrders={pendingOrders}
        aiUpdates={aiUpdateHistory}
      />
    </div>
  );
}
