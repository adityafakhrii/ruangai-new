import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profil & Sertifikat | Dashboard Peserta",
  description: "Atur nama lengkap yang tercetak pada sertifikat partisipasi RuangAI.",
};

export default function ParticipantProfilePage() {
  return (
    <div className="max-w-[680px]">
      <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
        Profil & nama sertifikat
      </h1>
      <p className="mt-1.5 text-sm text-slate-body">
        Nama lengkap di bawah ini digunakan otomatis saat RuangAI menerbitkan sertifikat partisipasi setelah event selesai.
      </p>

      <div className="mt-8 rounded-lg border border-[#e6e3db] bg-pure-white p-6">
        <dl className="space-y-4 text-sm">
          <div className="border-b border-whisper-border pb-4">
            <dt className="text-xs font-medium text-slate-body">
              Akun Google terhubung
            </dt>
            <dd className="mt-1 font-semibold text-charcoal-ink">
              Otomatis disinkronkan melalui Lanjutkan dengan Google
            </dd>
          </div>
          <div className="border-b border-whisper-border pb-4">
            <dt className="text-xs font-medium text-slate-body">
              Nama tercetak di sertifikat
            </dt>
            <dd className="mt-1 font-semibold text-charcoal-ink">
              Peserta Demo RuangAI
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-body">
              Status pembaruan profil
            </dt>
            <dd className="mt-1 text-slate-body">
              Formulir ubah nama sertifikat dan nomor WhatsApp aktif penuh pada Milestone 4 bersama fitur unduh sertifikat PDF.
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
