import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { getAuthStatus } from "@/lib/auth-status";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Mengenal RuangAI sebagai brand pembelajaran dan event AI praktis dari ekosistem pendidikan teknologi CODEPOLITAN sejak 2016.",
};

const PRINCIPLES = [
  {
    title: "Bisa diikuti siapa saja",
    body: "Tidak perlu latar belakang IT atau coding. Guru, pemilik usaha, staf kantor, hingga orang tua bisa belajar dari nol dengan bahasa sehari-hari.",
  },
  {
    title: "Dekat dengan kerja harian",
    body: "Studi kasus kami ambil langsung dari kebutuhan nyata: menyusun laporan, membuat materi ajar, mengelola toko online, hingga merangkum rapat.",
  },
  {
    title: "Langsung praktik, bukan cuma dengar",
    body: "Mentor memperagakan langkah demi langkah secara langsung. Anda bisa ikut mencoba, bertanya kapan saja, dan mengulang materinya lewat PDF serta rekaman.",
  },
  {
    title: "Tetap kritis dan bijak",
    body: "AI hanyalah alat bantu. Kami selalu membiasakan peserta memeriksa ulang hasil AI, menjaga privasi data, dan tetap memegang kendali keputusan.",
  },
];

const FORMATS = [
  {
    name: "Webinar online",
    href: "/events?category=webinar",
    desc: "Sesi santai dua jam lewat Zoom untuk menguasai satu topik AI praktis bersama mentor.",
  },
  {
    name: "Bootcamp praktik",
    href: "/events?category=bootcamp",
    desc: "Kelas intensif menyusun alur kerja AI siap pakai, lengkap dengan panduan dan tanya jawab.",
  },
  {
    name: "Workshop tatap muka",
    href: "/events?format=offline",
    desc: "Belajar langsung di lokasi bersama mentor dan peserta lain dengan pendampingan penuh.",
  },
  {
    name: "AI Update mingguan",
    href: "/events?category=ai_update",
    desc: "Rangkuman santai kabar dan tools AI terbaru tiap pekan agar Anda selalu up to date.",
  },
];

export default async function AboutPage() {
  const auth = await getAuthStatus();

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader
        isSignedIn={auth.isSignedIn}
        supabaseReady={isSupabaseConfigured()}
      />

      <main id="main-content" tabIndex={-1}>
        {/* Editorial Hero */}
        <section className="mx-auto max-w-[1380px] px-6 pb-16 pt-14 lg:px-8 lg:pb-20 lg:pt-20">
          <p className="text-sm font-semibold text-cerulean-deep">
            Cerita RuangAI
          </p>
          <h1 className="mt-3 max-w-[820px] text-3xl font-bold leading-[1.24] tracking-[-0.015em] text-charcoal-ink sm:text-[42px] lg:text-[46px]">
            Teknologi AI terus melaju. Kami hadir agar Anda tidak tertinggal.
          </h1>
          <p className="mt-6 max-w-[62ch] text-base leading-[1.78] text-slate-body sm:text-lg">
            RuangAI lahir dari pertanyaan sederhana: kenapa belajar AI terasa rumit bagi orang awam? Bersama CODEPOLITAN, kami merangkum cara pakai AI yang membumi agar siapa pun, dari pemula hingga pemilik usaha, bisa langsung mempraktikkannya.
          </p>
        </section>

        {/* Philosophy & Ecosystem */}
        <section className="border-y border-[#ebe8e0] bg-pure-white py-16 lg:py-24">
          <div className="mx-auto grid max-w-[1380px] gap-12 px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-bold leading-[1.3] tracking-[-0.015em] text-charcoal-ink sm:text-[30px]">
                Berawal dari ruang kelas teknologi CODEPOLITAN sejak 2016
              </h2>
            </div>
            <div className="space-y-5 text-base leading-[1.8] text-slate-body lg:col-span-7">
              <p>
                Sebelum RuangAI ada, tim{" "}
                <a
                  href="https://codepolitan.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-cerulean-deep underline decoration-cerulean-sky underline-offset-4 transition-colors hover:text-charcoal-ink"
                >
                  CODEPOLITAN
                </a>{" "}
                sudah lebih dulu mendampingi ratusan ribu pembelajar teknologi di Indonesia sejak 2016. Dari perjalanan itu kami melihat satu pola yang sama: orang tidak butuh istilah teknis yang rumit, mereka butuh contoh nyata yang bisa langsung dicoba.
              </p>
              <p>
                Itulah alasan setiap sesi RuangAI selalu dimulai dari masalah sehari-hari. Mulai dari merapikan pekerjaan kantor, menyiapkan bahan ajar, sampai memasarkan produk usaha, semuanya dipandu pelan-pelan langkah demi langkah.
              </p>
              <div className="pt-1">
                <a
                  href="https://codepolitan.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#dce1e7] bg-warm-alabaster px-4 py-2 text-sm font-semibold text-cerulean-deep transition-colors hover:border-cerulean-sky hover:bg-pure-white hover:text-charcoal-ink"
                >
                  <span>Kunjungi codepolitan.com</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Four Learning Principles */}
        <section className="mx-auto max-w-[1380px] px-6 py-16 lg:px-8 lg:py-24">
          <h2 className="max-w-[560px] text-2xl font-bold leading-[1.3] tracking-[-0.015em] text-charcoal-ink sm:text-[30px]">
            Empat pegangan kami di setiap sesi belajar
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((item, idx) => (
              <div
                key={item.title}
                className="flex h-full flex-col rounded-2xl border border-[#e3e0d8] bg-pure-white p-6 shadow-[0_4px_16px_rgba(34,44,52,0.03)] transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-cerulean-sky/70 hover:shadow-[0_14px_30px_rgba(45,110,142,0.08)]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-soft-mist text-xs font-bold tabular-nums text-cerulean-deep">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 min-h-[3.25rem] text-lg font-semibold leading-snug text-charcoal-ink">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-slate-body">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Event Formats */}
        <section className="border-y border-[#ebe8e0] bg-pure-white py-16 lg:py-24">
          <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
            <h2 className="text-2xl font-bold leading-[1.3] tracking-[-0.015em] text-charcoal-ink sm:text-[30px]">
              Pilih gaya belajar yang paling nyaman untuk Anda
            </h2>

            <div className="mt-10 divide-y divide-whisper-border border-y border-whisper-border">
              {FORMATS.map((fmt) => (
                <div
                  key={fmt.name}
                  className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-charcoal-ink">
                      {fmt.name}
                    </h3>
                    <p className="mt-1 max-w-[58ch] text-[15px] text-slate-body">
                      {fmt.desc}
                    </p>
                  </div>
                  <Link
                    href={fmt.href}
                    className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
                  >
                    <span>Lihat jadwal</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Organizations & Collaboration */}
        <section
          id="organisasi"
          className="mx-auto max-w-[1380px] px-6 py-16 lg:px-8 lg:py-24"
        >
          <div className="rounded-xl border border-[#dce9f0] bg-[#eef7fb] p-8 sm:p-12">
            <h2 className="max-w-[600px] text-2xl font-semibold tracking-[-0.025em] text-charcoal-ink sm:text-3xl">
              Kolaborasi pelatihan AI untuk perusahaan, kampus, dan komunitas
            </h2>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-slate-body">
              Tim RuangAI siap menyusun sesi in-house training baik secara online maupun workshop tatap muka dengan silabus yang disesuaikan dengan departemen, peran kerja, dan kebijakan data organisasi Anda.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href="/events"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-3 text-[15px] font-semibold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep"
              >
                <span>Lihat jadwal event publik</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <a
                href="mailto:hello@ruangai.id?subject=Kolaborasi%20Pelatihan%20AI%20RuangAI"
                className="text-[15px] font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
              >
                Hubungi tim via email hello@ruangai.id
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
