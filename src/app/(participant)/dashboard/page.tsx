import type { Metadata } from "next";
import Link from "next/link";
import { Award, CalendarCheck, FileText, PlayCircle } from "lucide-react";
import { getParticipantRegistrations } from "@/lib/checkout";
import { readDemoCertificates } from "@/lib/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { ParticipantEventsBoard } from "@/components/dashboard/ParticipantEventsBoard";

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
  const { registrations, pendingOrders, isDemoMode } =
    await getParticipantRegistrations();
  const certRegIds = await getCertificateRegistrationIds(isDemoMode);

  const enrichedRegs = registrations.map((r) => ({
    registration: r.registration,
    event: r.event,
    tier: r.tier,
    hasCertificate:
      certRegIds.has(r.registration.id) || r.event.status === "completed",
  }));

  const materialsCount = enrichedRegs.filter(
    (r) => r.tier.includes_materials,
  ).length;
  const recordingsCount = enrichedRegs.filter(
    (r) => r.tier.includes_recording,
  ).length;
  const certificatesCount = enrichedRegs.filter((r) => r.hasCertificate).length;

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Event saya
          </h1>
          <p className="mt-1.5 text-sm text-slate-body">
            Kelola tiket event online dan tatap muka, lanjutkan pembayaran tertunda, dan buka ruang belajar.
          </p>
        </div>
        <Link
          href="/events"
          className="inline-flex min-h-11 shrink-0 whitespace-nowrap items-center justify-center rounded-full bg-cerulean-deep px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
        >
          Cari event lainnya
        </Link>
      </div>

      {/* Stat Strip */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Event terdaftar",
            value: String(enrichedRegs.length),
            icon: CalendarCheck,
          },
          {
            label: "Akses materi PDF",
            value: String(materialsCount),
            icon: FileText,
          },
          {
            label: "Akses rekaman",
            value: String(recordingsCount),
            icon: PlayCircle,
          },
          {
            label: "Sertifikat siap",
            value: String(certificatesCount),
            icon: Award,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-md border border-[#e6e3db] bg-pure-white p-5"
            >
              <div className="flex items-center justify-between text-slate-body">
                <span className="text-xs font-medium">{item.label}</span>
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <p className="mt-2.5 text-2xl font-bold tabular-nums text-charcoal-ink">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <ParticipantEventsBoard
        registrations={enrichedRegs}
        pendingOrders={pendingOrders}
      />
    </div>
  );
}
