import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
    title: "Terbuka untuk non-teknis maupun praktisi",
    body: "AI bukan hanya milik tim rekayasa perangkat lunak. Setiap profesional, pendidik, kreator, dan pelaku usaha dapat belajar menggunakannya untuk menyelesaikan pekerjaan sehari-hari.",
  },
  {
    title: "Dekat dengan kasus kerja nyata",
    body: "Materi dan studi kasus setiap webinar, bootcamp, dan workshop tatap muka berangkat dari tantangan pekerjaan, pendidikan, dan operasional bisnis di Indonesia.",
  },
  {
    title: "Demonstrasi dan praktik langsung",
    body: "Bukan sekadar teori satu arah. Peserta melihat demonstrasi langsung, mencoba sendiri, bertanya kepada mentor, dan pulang membawa materi PDF serta rekaman untuk diulang.",
  },
  {
    title: "Kritis, etis, dan terverifikasi",
    body: "Kami mendorong kebiasaan memeriksa akurasi hasil AI, menjaga privasi data, serta menempatkan manusia sebagai pengambil keputusan akhir.",
  },
];

const FORMATS = [
  {
    name: "Webinar online",
    href: "/events?category=webinar",
    desc: "Sesi terarah berdurasi dua jam untuk memahami satu topik AI secara ringkas bersama praktisi lewat Zoom.",
  },
  {
    name: "Bootcamp praktik",
    href: "/events?category=bootcamp",
    desc: "Program intensif untuk merangkai workflow kerja nyata, dibekali workbook dan pendampingan mentor.",
  },
  {
    name: "Workshop tatap muka",
    href: "/events?format=offline",
    desc: "Sesi langsung di lokasi dengan kuota terbatas, E-Ticket QR, umpan balik karya langsung, dan jejaring peserta.",
  },
  {
    name: "AI Update mingguan",
    href: "/events?category=ai_update",
    desc: "Briefing kurasi berita, rilis model, dan demo tools AI paling relevan dalam tujuh hari terakhir.",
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
        <section className="mx-auto max-w-[1160px] px-6 pb-16 pt-14 lg:px-8 lg:pb-20 lg:pt-20">
          <h1 className="max-w-[820px] text-4xl font-bold leading-[1.06] tracking-[-0.04em] text-charcoal-ink sm:text-5xl">
            AI membuka banyak kemungkinan, dan kami ingin lebih banyak orang bisa mengambil bagian
          </h1>
          <p className="mt-6 max-w-[64ch] text-base leading-relaxed text-slate-body sm:text-lg">
            RuangAI hadir sebagai brand pembelajaran dan katalog event AI praktis dari CODEPOLITAN untuk membantu individu, profesional, pendidik, dan pelaku usaha memahami AI, mencobanya langsung, lalu menerapkannya dalam pekerjaan sehari-hari.
          </p>
        </section>

        {/* Philosophy & Ecosystem */}
        <section className="border-y border-[#ebe8e0] bg-pure-white py-16 lg:py-24">
          <div className="mx-auto grid max-w-[1160px] gap-12 px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-charcoal-ink">
                Tumbuh di dalam ekosistem pendidikan teknologi CODEPOLITAN sejak 2016
              </h2>
            </div>
            <div className="space-y-5 text-base leading-relaxed text-slate-body lg:col-span-7">
              <p>
                RuangAI adalah bagian dari CODEPOLITAN, bukan perusahaan yang berdiri terpisah. Pengalaman CODEPOLITAN sejak 2016 dalam membangun kelas teknologi, komunitas, dan kolaborasi industri menjadi fondasi kurikulum RuangAI.
              </p>
              <p>
                Kami percaya belajar AI tidak harus dimulai dari istilah teknis yang rumit. Mulailah dari satu kebutuhan kerja yang nyata, praktikkan bersama mentor, evaluasi hasilnya, lalu tingkatkan kemampuanmu bertahap.
              </p>
            </div>
          </div>
        </section>

        {/* Four Learning Principles */}
        <section className="mx-auto max-w-[1160px] px-6 py-16 lg:px-8 lg:py-24">
          <h2 className="max-w-[540px] text-3xl font-semibold tracking-[-0.03em] text-charcoal-ink">
            Cara kami merancang setiap sesi belajar
          </h2>

          <div className="mt-10 grid gap-8 border-t border-[#e6e3db] pt-10 md:grid-cols-2">
            {PRINCIPLES.map((item) => (
              <div key={item.title}>
                <h3 className="text-lg font-semibold text-charcoal-ink">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-[54ch] text-[15px] leading-relaxed text-slate-body">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Event Formats */}
        <section className="border-y border-[#ebe8e0] bg-pure-white py-16 lg:py-24">
          <div className="mx-auto max-w-[1160px] px-6 lg:px-8">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-charcoal-ink">
              Pilih format belajar yang sesuai dengan tujuanmu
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
          className="mx-auto max-w-[1160px] px-6 py-16 lg:px-8 lg:py-24"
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
                <span>Lihat katalog event publik</span>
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
