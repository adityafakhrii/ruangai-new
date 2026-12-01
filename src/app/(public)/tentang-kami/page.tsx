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
    body: "Tanpa latar belakang IT atau coding. Dibawakan dengan bahasa sehari-hari.",
    cardClass: "bg-cerulean-deep text-pure-white",
    bodyClass: "text-[#eaf6fb]",
    illustration: "community",
  },
  {
    title: "Dekat dengan kerja harian",
    body: "Studi kasus nyata untuk laporan, materi ajar, hingga urusan usaha.",
    cardClass: "bg-[#d8edf6] text-charcoal-ink",
    bodyClass: "text-charcoal-ink/80",
    illustration: "work",
  },
  {
    title: "Langsung praktik bersama",
    body: "Dipandu langkah demi langkah, bebas bertanya, dan ada rekaman ulang.",
    cardClass: "bg-vibrant-tangerine text-pure-white",
    bodyClass: "text-[#fff3ec]",
    illustration: "practice",
  },
  {
    title: "Tetap kritis dan bijak",
    body: "Biasakan cek ulang hasil AI, jaga privasi data, dan pegang kendali.",
    cardClass: "bg-soft-apricot text-charcoal-ink",
    bodyClass: "text-charcoal-ink/80",
    illustration: "shield",
  },
] as const;

function PrincipleIllustration({
  kind,
}: {
  kind: (typeof PRINCIPLES)[number]["illustration"];
}) {
  if (kind === "community") {
    return (
      <svg
        viewBox="0 0 240 130"
        fill="none"
        aria-hidden="true"
        className="w-full"
      >
        <rect x="18" y="18" width="128" height="40" rx="20" fill="#FBF8F1" />
        <circle cx="42" cy="38" r="8" fill="#7BBEDE" />
        <rect x="60" y="33" width="66" height="10" rx="5" fill="#2D6E8E" opacity="0.25" />
        <rect x="86" y="68" width="136" height="42" rx="21" fill="#FFE4D7" />
        <circle cx="198" cy="89" r="8" fill="#F96E2B" />
        <rect x="108" y="84" width="70" height="10" rx="5" fill="#D95314" opacity="0.28" />
      </svg>
    );
  }
  if (kind === "work") {
    return (
      <svg
        viewBox="0 0 240 130"
        fill="none"
        aria-hidden="true"
        className="w-full"
      >
        <rect x="34" y="24" width="172" height="106" rx="18" fill="#FFFFFF" />
        <rect x="54" y="44" width="64" height="12" rx="6" fill="#2D6E8E" />
        <rect x="54" y="66" width="132" height="9" rx="4.5" fill="#C9E5F0" />
        <rect x="54" y="84" width="106" height="9" rx="4.5" fill="#C9E5F0" />
        <circle cx="176" cy="48" r="14" fill="#F96E2B" />
        <path
          d="M171 48l3.5 3.5 6.5-7"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "practice") {
    return (
      <svg
        viewBox="0 0 240 130"
        fill="none"
        aria-hidden="true"
        className="w-full"
      >
        <rect x="32" y="26" width="176" height="90" rx="16" fill="#FFF8F3" />
        <rect x="20" y="112" width="200" height="12" rx="6" fill="#FFE4D7" />
        <circle cx="120" cy="71" r="24" fill="#2D6E8E" />
        <path d="M114 61l18 10-18 10V61Z" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 240 130"
      fill="none"
      aria-hidden="true"
      className="w-full"
    >
      <circle cx="120" cy="82" r="56" fill="#FFFFFF" opacity="0.7" />
      <path
        d="M120 28l44 17v34c0 26.5-18.8 47.4-44 55-25.2-7.6-44-28.5-44-55V45l44-17Z"
        fill="#2D6E8E"
      />
      <path
        d="M104 77l11 11 22-22"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
          <h2 className="text-2xl font-bold leading-[1.3] tracking-[-0.015em] text-charcoal-ink sm:text-[32px]">
            Empat pegangan kami di setiap sesi belajar
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((item) => (
              <div
                key={item.title}
                className={`flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[28px] pt-7 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_20px_42px_rgba(34,44,52,0.12)] ${item.cardClass}`}
              >
                <div className="px-6 text-center">
                  <h3 className="text-xl font-bold leading-snug">
                    {item.title}
                  </h3>
                  <p className={`mt-2.5 text-sm leading-relaxed ${item.bodyClass}`}>
                    {item.body}
                  </p>
                </div>

                <div className="mt-6 px-4 pt-2">
                  <PrincipleIllustration kind={item.illustration} />
                </div>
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
