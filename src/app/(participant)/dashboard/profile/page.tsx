import type { Metadata } from "next";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { getParticipantRegistrations } from "@/lib/checkout";
import { readDemoCertificates } from "@/lib/demo-store";
import { getParticipantProfile } from "@/lib/participant";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Profil & Sertifikat | Dashboard Peserta",
  description:
    "Atur nama lengkap yang tercetak pada sertifikat partisipasi RuangAI.",
};

export default async function ParticipantProfilePage() {
  const [{ profile, certificateNameLocked }, { registrations }] = await Promise.all([
    getParticipantProfile(),
    getParticipantRegistrations(),
  ]);

  let certificatesCount = 0;
  if (!isSupabaseConfigured()) {
    const certs = await readDemoCertificates();
    const certIds = new Set(certs.map((c) => c.registration_id));
    certificatesCount = registrations.filter(
      (r) => certIds.has(r.registration.id) || r.event.status === "completed",
    ).length;
  } else {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { count } = await supabase
        .from("certificates")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);
      certificatesCount = count ?? 0;
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
        Profil & nama sertifikat
      </h1>
      <p className="mt-1.5 max-w-[62ch] text-sm text-slate-body">
        Perbarui nama lengkap yang akan dicetak otomatis pada sertifikat partisipasi serta informasi kontak aktifmu.
      </p>

      <ProfileForm
        initialProfile={profile}
        registeredCount={registrations.length}
        certificatesCount={certificatesCount}
        certificateNameLocked={certificateNameLocked}
      />
    </div>
  );
}
