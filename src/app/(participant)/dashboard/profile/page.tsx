import type { Metadata } from "next";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { getParticipantProfile } from "@/lib/participant";

export const metadata: Metadata = {
  title: "Profil & Sertifikat | Dashboard Peserta",
  description:
    "Atur nama lengkap yang tercetak pada sertifikat partisipasi RuangAI.",
};

export default async function ParticipantProfilePage() {
  const { profile } = await getParticipantProfile();

  return (
    <div className="max-w-[680px]">
      <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
        Profil & nama sertifikat
      </h1>
      <p className="mt-1.5 text-sm text-slate-body">
        Perbarui nama lengkap yang akan dicetak otomatis pada sertifikat partisipasi serta informasi kontak aktifmu.
      </p>

      <ProfileForm initialProfile={profile} />
    </div>
  );
}
