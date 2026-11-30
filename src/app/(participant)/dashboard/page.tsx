import type { Metadata } from "next";
import Link from "next/link";
import { Award, CalendarCheck, FileText, PlayCircle } from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";

export const metadata: Metadata = {
  title: "Dashboard Peserta",
  description:
    "Kelola keikutsertaan event RuangAI, unduh materi PDF, tonton rekaman video, dan ambil sertifikat partisipasi.",
};

export default function ParticipantDashboardPage() {
  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto max-w-[1160px] px-6 py-10 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-charcoal-ink sm:text-3xl">
              Dashboard Peserta
            </h1>
            <p className="mt-1.5 text-sm text-slate-body">
              Kelola tiket event online dan offline, unduh materi PDF, tonton rekaman, dan akses sertifikat partisipasi.
            </p>
          </div>
          <Link
            href="/#katalog"
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-cerulean-deep px-4 py-2 text-sm font-bold text-pure-white hover:bg-charcoal-ink"
          >
            Cari Event Lainnya
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Event Diikuti",
              value: "0",
              icon: CalendarCheck,
              tint: "bg-soft-mist text-cerulean-deep",
            },
            {
              label: "Materi PDF Siap Unduh",
              value: "0",
              icon: FileText,
              tint: "bg-soft-apricot text-tangerine-deep",
            },
            {
              label: "Rekaman Tersedia",
              value: "0",
              icon: PlayCircle,
              tint: "bg-soft-mist text-cerulean-deep",
            },
            {
              label: "Sertifikat Partisipasi",
              value: "0",
              icon: Award,
              tint: "bg-status-success-bg text-status-success",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-md border border-whisper-border bg-pure-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-body">
                    {item.label}
                  </span>
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-sm ${item.tint}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-charcoal-ink">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        <section className="mt-8 rounded-md border border-whisper-border bg-pure-white p-8 text-center">
          <h2 className="text-lg font-bold text-charcoal-ink">
            Fondasi Milestone 1 Siap — Belum Ada Pendaftaran Aktif
          </h2>
          <p className="mx-auto mt-2 max-w-[54ch] text-sm text-slate-body">
            Setelah kredensial Supabase dan Google OAuth diisi di .env.local serta fitur checkout Milestone 3 aktif, seluruh event terdaftar beserta materi PDF, rekaman embed, dan sertifikat otomatis akan tampil di sini.
          </p>
        </section>
      </main>
    </div>
  );
}
