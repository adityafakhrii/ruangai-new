import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { HeroProductStage } from "@/components/public/HeroProductStage";
import { HomeCatalogSection } from "@/components/public/HomeCatalogSection";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { getPublishedEvents } from "@/lib/events";

const LEARNING_STAGES = [
  {
    step: "1",
    title: "Understand AI",
    category: "webinar",
    description:
      "Pahami cara kerja AI generatif, peluang nyata di bidangmu, serta batas akurasi dan etika penggunaannya.",
  },
  {
    step: "2",
    title: "Use AI",
    category: "ai_update",
    description:
      "Kuasai penyusunan prompt terukur dan tools harian untuk riset, dokumen, ringkasan, dan komunikasi kerja.",
  },
  {
    step: "3",
    title: "Apply AI",
    category: "bootcamp",
    description:
      "Rangkai pekerjaan berulang di tim operasional menjadi workflow otomatis yang stabil dan mudah diawasi.",
  },
  {
    step: "4",
    title: "Create with AI",
    category: "workshop",
    description:
      "Hasilkan konten kreatif, materi presentasi, dan prototipe digital melalui sesi praktik terbimbing.",
  },
];

export default async function HomePage() {
  const { events } = await getPublishedEvents();

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader />

      <main id="main-content" tabIndex={-1}>
        {/* Full-width Editorial Hero + Live Product Stage */}
        <section className="mx-auto max-w-[1160px] px-6 pb-20 pt-14 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="max-w-[780px]">
            <h1 className="text-[40px] font-bold leading-[1.04] tracking-[-0.04em] text-charcoal-ink sm:text-[54px] lg:text-[62px]">
              Belajar AI untuk pekerjaan nyata lewat kelas online dan tatap muka
            </h1>
            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-slate-body sm:text-lg">
              Ikuti webinar, bootcamp, AI Update, dan workshop offline RuangAI by CODEPOLITAN dengan pendaftaran satu klik Google dan ruang belajar terpadu.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href="/events"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-3 text-[15px] font-semibold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep"
              >
                <span>Jelajahi event</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <Link
                href="/tentang-kami"
                className="text-[15px] font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
              >
                Kenali RuangAI
              </Link>
            </div>
          </div>

          <HeroProductStage events={events} />
        </section>

        {/* Upcoming Online & Offline Event Catalog */}
        <HomeCatalogSection events={events} />

        {/* Learning Pathways as editorial hairline list instead of generic 4-card template */}
        <section className="mx-auto max-w-[1160px] px-6 py-20 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-charcoal-ink">
                Mulai dari tahap yang paling dekat dengan kebutuhanmu
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-body">
                Setiap kelas dipetakan ke empat tahap penguasaan agar kamu tahu persis langkah belajar berikutnya.
              </p>
            </div>

            <ol className="divide-y divide-[#e6e3db] border-y border-[#e6e3db] lg:col-span-8">
              {LEARNING_STAGES.map((stage) => (
                <li
                  key={stage.title}
                  className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-baseline"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="tabular-nums text-sm font-semibold text-cerulean-deep">
                      Tahap {stage.step}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-charcoal-ink">
                        {stage.title}
                      </h3>
                      <p className="mt-1.5 max-w-[52ch] text-[15px] leading-relaxed text-slate-body">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/events?category=${stage.category}`}
                    className="shrink-0 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
                  >
                    Lihat kelas
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Organizations & Custom Workshops */}
        <section className="mx-auto max-w-[1160px] px-6 pb-20 lg:px-8 lg:pb-24">
          <div className="grid items-center gap-8 rounded-xl border border-[#dce9f0] bg-[#eef7fb] p-8 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-charcoal-ink sm:text-3xl">
                Butuh pelatihan AI khusus untuk tim atau komunitas
              </h2>
              <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-slate-body">
                RuangAI by CODEPOLITAN menyelenggarakan in-house workshop online maupun tatap muka untuk perusahaan, kampus, dan organisasi dengan studi kasus yang disesuaikan dengan alur kerja tim Anda.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link
                href="/tentang-kami#organisasi"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cerulean-deep px-6 py-3 text-sm font-semibold text-pure-white transition-colors duration-150 hover:bg-charcoal-ink"
              >
                <span>Pelajari kolaborasi</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Authentic FAQ Accordion */}
        <FaqAccordion />
      </main>

      <SiteFooter />
    </div>
  );
}
