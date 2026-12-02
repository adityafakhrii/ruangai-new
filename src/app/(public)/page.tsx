import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  FileSpreadsheet,
  Layers,
  Lightbulb,
  PenTool,
  Rocket,
  Star,
  Workflow,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { LandingEventsUnified } from "@/components/public/LandingEventsUnified";
import { TrustedPartnersMarquee } from "@/components/public/TrustedPartnersMarquee";
import { AiUpdateShowcase } from "@/components/public/AiUpdateShowcase";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { HeroAmbientCanvas } from "@/components/motion/HeroAmbientCanvas";
import { LandingMotionChoreographer } from "@/components/motion/LandingMotionChoreographer";
import { getPublishedEvents } from "@/lib/events";
import {
  DEFAULT_AI_UPDATE_YOUTUBE_URL,
  getPublishedAiUpdates,
} from "@/lib/ai-updates";
import { getPromoBannerConfig } from "@/lib/promo-banner";
import { getLowestTierPrice } from "@/lib/event-utils";
import { formatEventDate, formatEventTime, formatRupiah } from "@/lib/format";
import { getAuthStatus } from "@/lib/auth-status";
import { getParticipantProfile } from "@/lib/participant";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const JOURNEY_STEPS = [
  {
    num: "01",
    title: "Understand AI",
    desc: "Kenali AI, cara kerjanya, manfaat, dan batasannya.",
    href: "/events?category=webinar",
    icon: Lightbulb,
    tint: "bg-soft-apricot text-tangerine-deep",
  },
  {
    num: "02",
    title: "Use AI",
    desc: "Gunakan AI untuk menulis, meriset, merangkum, dan bekerja.",
    href: "/events?category=webinar",
    icon: PenTool,
    tint: "bg-soft-apricot text-tangerine-deep",
  },
  {
    num: "03",
    title: "Apply AI",
    desc: "Terapkan AI pada pekerjaan, pendidikan, dan bisnis.",
    href: "/events?category=workshop",
    icon: Briefcase,
    tint: "bg-soft-apricot text-tangerine-deep",
  },
  {
    num: "04",
    title: "Create with AI",
    desc: "Buat konten, workflow, aplikasi, dan solusi dengan AI.",
    href: "/events?format=offline",
    icon: Rocket,
    tint: "bg-soft-apricot text-tangerine-deep",
  },
];

const MENTOR_IMAGES = [
  { src: "/images/landing/mentor-1.jpg", alt: "Mentor RuangAI Aditya Fakhri Riansyah" },
  { src: "/images/landing/mentor-2.jpg", alt: "Mentor RuangAI Aji Raga Pamungkas" },
  { src: "/images/landing/mentor-3.jpg", alt: "Mentor RuangAI Bahrul Rozak" },
  { src: "/images/landing/mentor-5.jpg", alt: "Mentor RuangAI Vira Indah Amelia" },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ watchAi?: string }>;
}) {
  const [params, { events }, { upcoming: aiUpdates, completed: completedAiUpdates }, auth, promoBanner] =
    await Promise.all([
      searchParams,
      getPublishedEvents(),
      getPublishedAiUpdates(),
      getAuthStatus(),
      getPromoBannerConfig(),
    ]);

  const participant = auth.isSignedIn ? await getParticipantProfile() : null;
  const onboardingCompleted = Boolean(participant?.profile.onboarding_completed);

  const mainEvents = events;
  const nextEvent = events[0] ?? null;
  const nextEventPrice = nextEvent ? getLowestTierPrice(nextEvent) : 0;

  return (
    <SmoothScroll>
      <div className="min-h-screen bg-warm-alabaster">
        {/* Top Admin-Managed Promo & Discount Strip */}
        {promoBanner.enabled && promoBanner.text ? (
          <div className="bg-cerulean-deep px-4 py-2 text-center text-xs text-[#eaf6fb] sm:text-[13px]">
            <span>{promoBanner.text}</span>
            {promoBanner.link_url ? (
              promoBanner.link_url.startsWith("/") ? (
                <Link
                  href={promoBanner.link_url}
                  className="ml-2 inline-flex items-center gap-1 font-semibold text-[#FFE4D7] underline hover:text-pure-white"
                >
                  <span>{promoBanner.link_label || "Lihat promo"}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              ) : (
                <a
                  href={promoBanner.link_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 inline-flex items-center gap-1 font-semibold text-[#FFE4D7] underline hover:text-pure-white"
                >
                  <span>{promoBanner.link_label || "Lihat promo"}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </a>
              )
            ) : null}
          </div>
        ) : null}

        <SiteHeader
          isSignedIn={auth.isSignedIn}
          supabaseReady={isSupabaseConfigured()}
        />

        <LandingMotionChoreographer>
          <main id="main-content" tabIndex={-1}>
            {/* 1. HERO SECTION — Faithful v7 2-column layout with subtle RuangAI radial gradient & interactive ambient nodes */}
            <section
              id="beranda"
              className="relative overflow-hidden bg-[radial-gradient(ellipse_70%_65%_at_80%_35%,rgba(201,229,240,0.58),transparent_70%),radial-gradient(ellipse_55%_55%_at_14%_75%,rgba(255,228,215,0.5),transparent_68%)] pb-16 pt-12 lg:pb-22 lg:pt-16"
            >
              <HeroAmbientCanvas />
              <div className="relative z-10 mx-auto grid max-w-[1380px] items-center gap-12 px-6 lg:grid-cols-[1.03fr_0.97fr] lg:px-8">
                <div>
                  <h1 className="max-w-[620px] text-[40px] font-extrabold leading-[1.08] tracking-[-0.03em] text-charcoal-ink sm:text-[54px] lg:text-[62px]">
                    <span data-hero-line className="block">
                      Belajar AI.
                    </span>
                    <span data-hero-line className="block">
                      Bekerja lebih{" "}
                      <span className="text-cerulean-deep">cerdas.</span>
                    </span>
                  </h1>
                  <p
                    data-hero-copy
                    className="mt-5 max-w-[520px] text-[17px] leading-[1.7] text-slate-body"
                  >
                    Webinar, bootcamp, AI Update, dan workshop tatap muka untuk pemula, profesional, dan pelaku usaha. Pahami teknologinya, coba langsung, lalu gunakan untuk menyelesaikan pekerjaan dan mewujudkan ide.
                  </p>

                  <div className="mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                    <a
                      data-hero-cta
                      href="#webinar"
                      className="inline-flex min-h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-vibrant-tangerine px-4 py-3 text-[13px] font-bold text-pure-white shadow-[0_8px_22px_rgba(249,110,43,0.22)] transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:bg-tangerine-deep sm:gap-2 sm:px-6 sm:text-sm"
                    >
                      <span>Temukan event</span>
                      <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    </a>
                    <Link
                      data-hero-cta
                      href="/events"
                      className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-full border border-[#d6d3cb] bg-pure-white/75 px-4 py-3 text-[13px] font-bold text-charcoal-ink backdrop-blur-xs transition-colors duration-150 hover:bg-pure-white sm:px-6 sm:text-sm"
                    >
                      Lihat semua jadwal
                    </Link>
                  </div>

                  <div
                    data-hero-meta
                    className="mt-7 flex items-center gap-3 text-xs font-medium text-slate-body"
                  >
                    <div className="flex pl-1" aria-hidden="true">
                      <span className="grid h-7 w-7 -ml-1 place-items-center rounded-full border-2 border-warm-alabaster bg-soft-mist text-[10px] font-extrabold text-cerulean-deep">
                        AI
                      </span>
                      <span className="grid h-7 w-7 -ml-1.5 place-items-center rounded-full border-2 border-warm-alabaster bg-soft-apricot text-[10px] font-extrabold text-tangerine-deep">
                        R
                      </span>
                      <span className="grid h-7 w-7 -ml-1.5 place-items-center rounded-full border-2 border-warm-alabaster bg-cerulean-sky text-[10px] font-extrabold text-charcoal-ink">
                        +
                      </span>
                    </div>
                    <span>
                      Online & tatap muka · Materi PDF & rekaman · Sertifikat digital
                    </span>
                  </div>
                </div>

                {/* Right Visual: Opsi B — Authentic Editorial Photo Bento + Live Next Event */}
                <div data-hero-stage className="relative">
                  <div
                    data-hero-bento-grid
                    className="grid grid-cols-12 gap-3.5 will-change-transform"
                  >
                    {/* Main authentic workshop studio photo */}
                    <div
                      data-hero-bento
                      className="relative col-span-12 aspect-[16/10] overflow-hidden rounded-[22px] border border-[#e7e5de] bg-pure-white shadow-[0_18px_46px_rgba(45,110,142,0.11)] sm:aspect-[16/9]"
                    >
                      <Image
                        src="/images/events/poster-workshop-offline.jpg"
                        alt="Suasana praktik langsung workshop AI bersama mentor RuangAI"
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 48vw"
                        className="object-cover object-center"
                      />
                    </div>

                    {/* Secondary clean online workspace photo (shown from sm upward to avoid mobile squeeze) */}
                    <div
                      data-hero-bento
                      className="relative hidden min-h-[168px] overflow-hidden rounded-[20px] border border-[#e7e5de] bg-pure-white shadow-[0_12px_30px_rgba(45,110,142,0.08)] sm:col-span-5 sm:block"
                    >
                      <Image
                        src="/images/events/poster-webinar-ai.jpg"
                        alt="Belajar AI praktis secara online dari ruang kerjamu"
                        fill
                        sizes="(max-width: 1024px) 42vw, 20vw"
                        className="object-cover object-center"
                      />
                    </div>

                    {/* Live Next Upcoming Event Card */}
                    {nextEvent ? (
                      <Link
                        data-hero-bento
                        href={`/events/${nextEvent.slug}`}
                        className="group col-span-12 flex flex-col justify-between rounded-[20px] border border-[#dce9f0] bg-pure-white p-4 shadow-[0_14px_34px_rgba(45,110,142,0.09)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-cerulean-sky hover:shadow-[0_18px_40px_rgba(45,110,142,0.14)] sm:col-span-7 sm:p-5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                            <span className="inline-flex items-center gap-1.5 text-cerulean-deep">
                              <span
                                aria-hidden="true"
                                className="h-2 w-2 rounded-full bg-vibrant-tangerine"
                              />
                              <span>Jadwal terdekat</span>
                            </span>
                            <span className="text-slate-body">
                              {nextEvent.format === "online"
                                ? "Online"
                                : (nextEvent.venue_city ?? "Tatap Muka")}
                            </span>
                          </div>
                          <p className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-charcoal-ink transition-colors group-hover:text-cerulean-deep sm:text-[15px]">
                            {nextEvent.title}
                          </p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-medium text-slate-body">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-cerulean-deep" aria-hidden="true" />
                              <span>{formatEventDate(nextEvent.start_at)}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="h-3 w-3 text-cerulean-deep" aria-hidden="true" />
                              <span>{formatEventTime(nextEvent.start_at)}</span>
                            </span>
                          </div>
                        </div>

                        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-whisper-border pt-3">
                          <span
                            className={`tabular-nums text-sm font-bold ${
                              nextEventPrice === 0
                                ? "text-status-success"
                                : "text-charcoal-ink"
                            }`}
                          >
                            {nextEventPrice === 0
                              ? "Gratis"
                              : formatRupiah(nextEventPrice)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-cerulean-deep">
                            <span>Lihat detail</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>

            {/* 1B. COMMUNITY STATS BAND — Right below Hero */}
            <section
              aria-labelledby="stats-heading"
              className="border-y border-[#ece9e1] bg-pure-white py-12 lg:py-16"
            >
              <div className="mx-auto grid max-w-[1380px] items-center gap-8 px-6 lg:grid-cols-12 lg:px-8">
                <div data-reveal="heading" className="lg:col-span-5">
                  <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
                    Komunitas RuangAI
                  </p>
                  <h2
                    id="stats-heading"
                    className="mt-2 text-[26px] font-bold leading-[1.22] tracking-[-0.02em] text-charcoal-ink sm:text-[32px]"
                  >
                    Gabung dengan Komunitas Ribuan Pembelajar AI
                  </h2>
                  <p className="mt-2.5 max-w-[44ch] text-sm leading-[1.68] text-slate-body">
                    Belajar AI secara terarah bersama praktisi dan ekosistem pendidikan teknologi CODEPOLITAN.
                  </p>
                </div>

                <div
                  data-stagger-group
                  className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-8 lg:col-span-7"
                >
                  <div
                    data-stagger-item
                    className="flex flex-col justify-center rounded-[18px] bg-vibrant-tangerine px-4 py-5 text-center text-pure-white shadow-[0_14px_34px_rgba(249,110,43,0.22)] sm:rounded-[20px] sm:px-7 sm:py-6"
                  >
                    <p className="font-display text-[32px] font-extrabold leading-none tracking-[-0.03em] tabular-nums sm:text-[48px] lg:text-[52px]">
                      <span data-count-to="35319" data-count-suffix="+">
                        35.319+
                      </span>
                    </p>
                    <p className="mt-2 text-xs font-semibold text-pure-white/95 sm:mt-2.5 sm:text-sm">
                      Peserta telah belajar
                    </p>
                  </div>

                  <div
                    aria-hidden="true"
                    className="hidden h-16 w-px bg-[#ece5d8] sm:block"
                  />

                  <div
                    data-stagger-item
                    className="flex flex-col justify-center rounded-[18px] border border-[#ece5d8] bg-warm-alabaster/75 px-4 py-5 text-center sm:rounded-none sm:border-0 sm:bg-transparent sm:px-2 sm:py-2"
                  >
                    <p className="font-display text-[32px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-vibrant-tangerine sm:text-[48px] lg:text-[52px]">
                      <span data-count-to="100" data-count-suffix="+">
                        100+
                      </span>
                    </p>
                    <p className="mt-2 text-xs font-semibold text-charcoal-ink sm:mt-2.5 sm:text-sm">
                      Materi belajar AI
                    </p>
                  </div>
                </div>
              </div>
            </section>

        {/* TRUSTED PARTNERS MARQUEE */}
        <TrustedPartnersMarquee />

        {/* 2. LEARNING JOURNEY — Faithful v7 2-column layout */}
        <section
          id="journey"
          className="border-t border-[#ece9e1] bg-warm-alabaster py-20 lg:py-24"
        >
          <div className="mx-auto grid max-w-[1380px] gap-10 px-6 lg:grid-cols-[0.88fr_1.12fr] lg:items-start lg:px-8">
            <div data-reveal="heading">
              <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
                Mulai Belajar
              </p>
              <h2 className="mt-2.5 text-[28px] font-bold leading-[1.2] tracking-[-0.02em] text-charcoal-ink sm:text-[36px] lg:text-[40px]">
                Belajar dari yang paling kamu butuhkan.
              </h2>
              <p className="mt-4 max-w-[42ch] text-[15px] leading-[1.7] text-slate-body">
                Tidak perlu menguasai semuanya sekaligus. Pilih langkah yang sesuai dengan kemampuan dan tujuanmu hari ini.
              </p>
              <Link
                href="/events"
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-cerulean-deep transition-colors hover:text-charcoal-ink"
              >
                <span>Jelajahi seluruh event</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>

            <div data-stagger-group className="grid gap-4 sm:grid-cols-2">
              {JOURNEY_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <Link
                    key={step.num}
                    data-stagger-item
                    href={step.href}
                    className="group flex flex-col justify-between rounded-[20px] border border-[#e7e5de] bg-pure-white p-6 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-cerulean-sky hover:shadow-[0_12px_30px_rgba(45,110,142,0.08)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`grid h-12 w-12 shrink-0 place-items-center rounded-[13px] transition-transform duration-200 group-hover:scale-105 ${step.tint}`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold tabular-nums text-cool-stone">
                          {step.num}
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 text-slate-body transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cerulean-deep"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div className="mt-5">
                      <h3 className="text-[18px] font-bold text-charcoal-ink">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-[1.6] text-slate-body">
                        {step.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. EVENT ONLINE & TATAP MUKA (UNIFIED SECTION) */}
        <section
          id="webinar"
          className="border-t border-[#ece9e1] bg-pure-white py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
            <div
              data-reveal="heading"
              className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-10"
            >
              <div className="max-w-[580px]">
                <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
                  Webinar &amp; Workshop
                </p>
                <h2 className="mt-2.5 text-[28px] font-bold leading-[1.2] tracking-[-0.02em] text-charcoal-ink sm:text-[36px] lg:text-[40px]">
                  Webinar dan workshop AI yang akan datang.
                </h2>
              </div>
              <p className="max-w-[440px] text-[15px] leading-[1.7] text-slate-body">
                Pilih sesi webinar interaktif atau workshop praktik langsung bersama mentor. Setiap kelas dilengkapi panduan praktis, pendampingan, dan sertifikat.
              </p>
            </div>

            <LandingEventsUnified events={mainEvents} />
          </div>
        </section>

        {/* 3B. BOOTCAMP INTENSIF */}
        <section
          id="bootcamp"
          className="border-t border-[#ece9e1] bg-warm-alabaster py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
            <div
              data-reveal="heading"
              className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-10"
            >
              <div className="max-w-[580px]">
                <p className="text-xs font-semibold tracking-wide text-tangerine-deep">
                  Program Bootcamp Intensif
                </p>
                <h2 className="mt-2.5 text-[28px] font-bold leading-[1.2] tracking-[-0.02em] text-charcoal-ink sm:text-[36px] lg:text-[40px]">
                  Naik kelas lebih cepat lewat bootcamp praktik terarah.
                </h2>
              </div>
              <p className="max-w-[460px] text-[15px] leading-[1.7] text-slate-body">
                Dirancang buat kamu yang ingin membangun proyek nyata siap pakai bersama mentor praktisi di ekosistem CODEPOLITAN.
              </p>
            </div>

            <div
              data-stagger-group
              className="mt-10 grid gap-6 md:grid-cols-2"
            >
              {/* Automation Bootcamp */}
              <a
                href="https://www.codepolitan.com"
                target="_blank"
                rel="noopener noreferrer"
                data-stagger-item
                className="group flex flex-col justify-between rounded-[24px] border border-[#e5e2da] bg-pure-white p-7 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-cerulean-sky hover:shadow-[0_18px_40px_rgba(45,110,142,0.1)] sm:p-8"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-13 w-13 place-items-center rounded-[16px] bg-soft-mist text-cerulean-deep transition-transform duration-200 group-hover:scale-105">
                      <Bot className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-mist/80 px-3 py-1 text-xs font-semibold text-cerulean-deep">
                      <span>CODEPOLITAN</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>

                  <h3 className="mt-6 text-2xl font-bold tracking-[-0.02em] text-charcoal-ink transition-colors group-hover:text-cerulean-deep">
                    Automation Bootcamp
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.7] text-slate-body">
                    Bangun alur kerja otomatis berbasis AI untuk operasional harian, layanan pelanggan, integrasi webhook, dan pengolahan data tanpa repot kerja berulang.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-charcoal-ink">
                    {[
                      "Integrasi workflow multi-aplikasi dengan n8n & AI agent",
                      "Studi kasus otomasi marketing, admin, dan operasional bisnis",
                      "Mentoring langsung & portofolio workflow siap pakai",
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-cerulean-deep"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-[#efede7] pt-5">
                  <span className="text-xs font-medium text-slate-body">
                    Halaman resmi di codepolitan.com
                  </span>
                  <span className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-cerulean-deep px-5 py-2 text-sm font-semibold text-pure-white transition-colors group-hover:bg-charcoal-ink">
                    <span>Lihat detail bootcamp</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </a>

              {/* Vibe Coding Bootcamp */}
              <a
                href="https://www.codepolitan.com/p/page-vibecoding"
                target="_blank"
                rel="noopener noreferrer"
                data-stagger-item
                className="group flex flex-col justify-between rounded-[24px] border border-[#e5e2da] bg-pure-white p-7 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-vibrant-tangerine/70 hover:shadow-[0_18px_40px_rgba(249,110,43,0.1)] sm:p-8"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-13 w-13 place-items-center rounded-[16px] bg-soft-apricot text-tangerine-deep transition-transform duration-200 group-hover:scale-105">
                      <Code2 className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-apricot px-3 py-1 text-xs font-semibold text-tangerine-deep">
                      <span>CODEPOLITAN</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>

                  <h3 className="mt-6 text-2xl font-bold tracking-[-0.02em] text-charcoal-ink transition-colors group-hover:text-tangerine-deep">
                    Vibe Coding Bootcamp
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.7] text-slate-body">
                    Ubah ide produk menjadi aplikasi web nyata bersama AI coding assistant, dari perencanaan fitur dan desain antarmuka hingga rilis online.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-charcoal-ink">
                    {[
                      "Kolaborasi efektif bersama AI coding tools dari nol hingga deploy",
                      "Struktur prompt, arsitektur aplikasi, dan debugging terarah",
                      "Cocok untuk non-coder maupun developer yang ingin bergerak lebih cepat",
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-vibrant-tangerine"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-[#efede7] pt-5">
                  <span className="text-xs font-medium text-slate-body">
                    codepolitan.com/p/page-vibecoding
                  </span>
                  <span className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors group-hover:bg-tangerine-deep">
                    <span>Lihat detail bootcamp</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* 4. AI UPDATE */}
        {aiUpdates.length > 0 || completedAiUpdates.length > 0 ? (
          <section
            id="ai-update"
            className="border-t border-[#ece9e1] bg-pure-white py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
              <div
                data-reveal="heading"
                className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-10"
              >
                <div className="max-w-[580px]">
                  <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
                    YouTube Live Mingguan · Gratis
                  </p>
                  <h2 className="mt-2.5 text-[28px] font-bold leading-[1.2] tracking-[-0.02em] text-charcoal-ink sm:text-[36px] lg:text-[40px]">
                    Jangan sampai ketinggalan perkembangan AI pekan ini.
                  </h2>
                </div>
                <div className="max-w-[440px]">
                  <p className="text-[15px] leading-[1.7] text-slate-body">
                    Berita, tools, dan pembaruan AI tujuh hari terakhir yang dikurasi dan dibahas gratis bersama praktisi secara langsung di YouTube Live.
                  </p>
                  <a
                    href={DEFAULT_AI_UPDATE_YOUTUBE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-vibrant-tangerine transition-colors hover:text-tangerine-deep"
                  >
                    <span>Kunjungi YouTube CODEPOLITAN</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <AiUpdateShowcase
                upcoming={aiUpdates.slice(0, 2)}
                completed={completedAiUpdates}
                isSignedIn={auth.isSignedIn}
                onboardingCompleted={onboardingCompleted}
                initialProfile={participant?.profile ?? null}
                supabaseReady={isSupabaseConfigured()}
                initialWatchAiId={params.watchAi}
                showCompletedSection
                maxCompleted={3}
              />

              <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-center">
                <Link
                  href="/ai-update"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-soft-mist px-6 py-2.5 text-sm font-semibold text-cerulean-deep transition-colors hover:bg-cerulean-sky/50"
                >
                  <span>Lihat semua jadwal &amp; rekaman AI Update</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        {/* 6. COMMUNITY & MENTOR SECTION */}
        <section
          id="mentor"
          className="border-t border-[#ece9e1] bg-[#FBF8F1] py-20 lg:py-24"
        >
          <div className="mx-auto grid max-w-[1380px] items-center gap-12 px-6 lg:grid-cols-[0.82fr_1.18fr] lg:px-8">
            <div data-reveal="heading" className="max-w-[480px]">
              <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
                Mentor Praktisi
              </p>
              <h2 className="mt-2.5 text-[28px] font-bold leading-[1.2] tracking-[-0.02em] text-charcoal-ink sm:text-[36px] lg:text-[40px]">
                Sudah coba AI, tapi hasilnya belum sesuai harapan?
              </h2>
              <p className="mt-5 text-[15px] leading-[1.75] text-slate-body">
                Bingung memilih tools atau menyusun prompt? Belajar langsung dari mentor praktisi yang membimbingmu mengubah rasa penasaran menjadi keterampilan siap pakai.
              </p>
              <Link
                href="/events"
                className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-3 text-sm font-semibold text-pure-white shadow-[0_8px_22px_rgba(249,110,43,0.2)] transition-colors hover:bg-tangerine-deep"
              >
                <span>Mulai belajar bersama</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>

            <div>
              <div className="mb-4 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                <span className="text-sm font-bold text-cerulean-deep">
                  Kenali para mentor
                </span>
                <p className="text-xs text-slate-body">
                  Belajar dari praktisi dengan bidang keahlian yang beragam.
                </p>
              </div>

              <div
                data-stagger-group
                className="grid grid-cols-2 gap-3.5 sm:grid-cols-4"
              >
                {MENTOR_IMAGES.map((mentor) => (
                  <div
                    key={mentor.src}
                    data-stagger-item
                    className="group overflow-hidden rounded-[16px] bg-charcoal-ink shadow-[0_8px_22px_rgba(45,110,142,0.1)]"
                  >
                    <Image
                      src={mentor.src}
                      alt={mentor.alt}
                      width={240}
                      height={340}
                      className="aspect-[0.68] h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. KARYA NYATA */}
        <section
          id="karya"
          className="border-t border-[#ece9e1] bg-pure-white py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
            <div
              data-reveal="heading"
              className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-10"
            >
              <div className="max-w-[600px]">
                <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
                  Hasil Belajar Praktis
                </p>
                <h2 className="mt-2.5 text-[28px] font-bold leading-[1.2] tracking-[-0.02em] text-charcoal-ink sm:text-[36px] lg:text-[40px]">
                  Bukan cuma belajar AI. Saatnya menghasilkan karya nyata.
                </h2>
              </div>
              <p className="max-w-[460px] text-[15px] leading-[1.7] text-slate-body">
                Sudah tahu berbagai tools AI, tapi masih bingung mau mulai membuat apa? Pelajari cara membangun dokumen kerja, konten kreatif, hingga alur kerja otomatis yang siap dipakai.
              </p>
            </div>

            <div
              data-stagger-group
              className="mt-10 grid gap-6 md:grid-cols-3"
            >
              {[
                {
                  title: "Dokumen & Presentasi",
                  desc: "Susun laporan riset, proposal, dan presentasi kerja yang terstruktur dengan bantuan AI.",
                  icon: FileSpreadsheet,
                  tint: "bg-soft-mist text-cerulean-deep",
                },
                {
                  title: "Konten Kreatif",
                  desc: "Produksi visual, naskah promosi, dan kalender konten yang konsisten dengan identitas brand.",
                  icon: Layers,
                  tint: "bg-soft-apricot text-tangerine-deep",
                },
                {
                  title: "Workflow & Aplikasi",
                  desc: "Bangun alur kerja otomatis dan prototipe produk digital melalui kelas praktik lanjutan.",
                  icon: Workflow,
                  tint: "bg-[#e7f4fa] text-cerulean-deep",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.title}
                    data-stagger-item
                    className="rounded-[20px] border border-[#e7e5de] bg-warm-alabaster/60 p-6 transition-[transform,border-color,box-shadow,background-color] duration-300 ease-out hover:-translate-y-1 hover:border-cerulean-sky/60 hover:bg-pure-white hover:shadow-[0_14px_32px_rgba(45,110,142,0.08)] sm:p-7"
                  >
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-[12px] ${card.tint}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-charcoal-ink">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-[1.65] text-slate-body">
                      {card.desc}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Testimoni Peserta */}
            <div className="mt-14 border-t border-[#ece9e1] pt-12">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-tangerine-deep">
                    Testimoni Peserta
                  </p>
                  <h3 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-[26px]">
                    Cerita nyata dari peserta RuangAI
                  </h3>
                </div>
                <p className="text-sm text-slate-body">
                  Dari pemula hingga pelaku usaha yang sudah mempraktikkan AI.
                </p>
              </div>

              <div
                className="relative mt-3 overflow-hidden py-10"
                style={{
                  maskImage:
                    "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
                }}
              >
                <div className="animate-testimonial-marquee flex w-max gap-5 pr-5">
                  {(() => {
                    const testimonials = [
                      {
                        name: "Hendra Wijaya",
                        role: "Pemilik Usaha Kuliner · Bandung",
                        avatar: "/images/landing/alumni-1.webp",
                        initials: "HW",
                        tint: "bg-soft-mist text-cerulean-deep",
                        quote:
                          "Awalnya saya sama sekali belum paham soal AI, tapi penjelasannya pelan dan gampang diikuti. Sekarang bikin promo dan balasan pelanggan jauh lebih cepat.",
                      },
                      {
                        name: "Ibu Ratna Sari",
                        role: "Guru SMA · Yogyakarta",
                        avatar: "/images/landing/alumni-2.webp",
                        initials: "RS",
                        tint: "bg-soft-apricot text-tangerine-deep",
                        quote:
                          "Materinya sangat membantu untuk menyusun modul ajar dan ringkasan materi kelas. Tidak bertele-tele dan langsung bisa dipraktikkan.",
                      },
                      {
                        name: "Nadia Kusuma",
                        role: "Product & Marketing · Jakarta",
                        avatar: "/images/landing/alumni-3.webp",
                        initials: "NK",
                        tint: "bg-[#e7f4fa] text-cerulean-deep",
                        quote:
                          "Workflow AI yang diajarkan langsung kepakai untuk laporan mingguan tim dan kalender konten. Sertifikatnya juga terbit otomatis.",
                      },
                      {
                        name: "Budi Santoso",
                        role: "Kepala Bagian Operasional · Surabaya",
                        avatar: null,
                        initials: "BS",
                        tint: "bg-soft-mist text-cerulean-deep",
                        quote:
                          "Saya sudah umur 50-an, tapi cara penyampaian mentornya sabar sekali. Rekap notulen rapat sekarang selesai dalam hitungan menit.",
                      },
                      {
                        name: "Dewi Lestari",
                        role: "HR & Rekrutmen · Tangerang",
                        avatar: null,
                        initials: "DL",
                        tint: "bg-soft-apricot text-tangerine-deep",
                        quote:
                          "Sesi tanya jawabnya interaktif dan langsung membahas kasus kerja nyata. Sangat membantu menyusun SOP dan materi onboarding karyawan.",
                      },
                      {
                        name: "Rizky Pratama",
                        role: "Founder Agensi Kreatif · Medan",
                        avatar: null,
                        initials: "RP",
                        tint: "bg-[#e7f4fa] text-cerulean-deep",
                        quote:
                          "Workshop vibe coding dan automasi membuka cara kerja baru bagi tim kami. Dari ide sampai prototipe bisa jadi jauh lebih singkat.",
                      },
                      {
                        name: "Siti Aminah",
                        role: "Pengelola Toko Online · Semarang",
                        avatar: null,
                        initials: "SA",
                        tint: "bg-status-success-bg text-status-success",
                        quote:
                          "Dulu bingung mau pakai ChatGPT mulai dari mana. Setelah ikut webinar gratisnya, langsung lanjut bootcamp dan omzet konten ikut naik.",
                      },
                      {
                        name: "Dr. Arif Hidayat",
                        role: "Dosen & Peneliti · Makassar",
                        avatar: null,
                        initials: "AH",
                        tint: "bg-soft-mist text-cerulean-deep",
                        quote:
                          "Pendekatan etis dan terstruktur untuk riset literatur serta penyusunan bahan ajar. Materi PDF-nya rapi untuk dipelajari ulang.",
                      },
                      {
                        name: "Yuniarti Putri",
                        role: "Finance & Admin · Bekasi",
                        avatar: null,
                        initials: "YP",
                        tint: "bg-soft-apricot text-tangerine-deep",
                        quote:
                          "Belajar bikin formula spreadsheet dan ringkasan laporan keuangan pakai AI ternyata tidak sesulit yang dibayangkan.",
                      },
                      {
                        name: "Fajar Nugroho",
                        role: "Mahasiswa Tingkat Akhir · Malang",
                        avatar: null,
                        initials: "FN",
                        tint: "bg-[#e7f4fa] text-cerulean-deep",
                        quote:
                          "Cocok banget buat yang baru mulai kenal AI. Dapat rekaman sesi dan sertifikat resmi yang bisa langsung diverifikasi.",
                      },
                    ];

                    return [...testimonials, ...testimonials].map(
                      (item, idx) => (
                        <article
                          key={`${item.name}-${idx}`}
                          aria-hidden={idx >= testimonials.length}
                          className="relative flex w-[320px] shrink-0 flex-col justify-between rounded-[20px] border border-[#e7e5de] bg-warm-alabaster/60 p-6 transition-[transform,border-color,box-shadow,background-color] duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:z-20 hover:-translate-y-1.5 hover:scale-[1.09] hover:border-cerulean-deep/65 hover:bg-pure-white hover:shadow-[0_24px_48px_rgba(45,110,142,0.18)] sm:w-[360px]"
                        >
                          <div>
                            <div
                              className="flex items-center gap-1 text-vibrant-tangerine"
                              aria-label="5 dari 5 bintang"
                            >
                              {Array.from({ length: 5 }).map((_, starIdx) => (
                                <Star
                                  key={starIdx}
                                  className="h-4 w-4 fill-vibrant-tangerine text-vibrant-tangerine"
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                            <p className="mt-4 text-[15px] leading-[1.7] text-charcoal-ink/90">
                              &ldquo;{item.quote}&rdquo;
                            </p>
                          </div>

                          <div className="mt-6 flex items-center gap-3.5 border-t border-[#e7e5de] pt-4">
                            {item.avatar ? (
                              <Image
                                src={item.avatar}
                                alt={item.name}
                                width={44}
                                height={44}
                                className="h-11 w-11 shrink-0 rounded-full border border-[#e3e0d8] object-cover"
                              />
                            ) : (
                              <span
                                aria-hidden="true"
                                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#e3e0d8] text-sm font-bold ${item.tint}`}
                              >
                                {item.initials}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-charcoal-ink">
                                {item.name}
                              </p>
                              <p className="truncate text-xs text-slate-body">
                                {item.role}
                              </p>
                            </div>
                          </div>
                        </article>
                      ),
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. FOR ORGANIZATIONS */}
        <section id="organisasi" className="bg-warm-alabaster py-16 lg:py-20">
          <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
            <div
              data-reveal="banner"
              className="flex flex-col justify-between gap-6 rounded-[24px] border border-[#cbe2ee] bg-soft-mist/60 p-8 sm:p-11 lg:flex-row lg:items-center"
            >
              <div className="max-w-[640px]">
                <h2 className="text-2xl font-bold leading-[1.25] tracking-[-0.02em] text-charcoal-ink sm:text-[32px]">
                  Ingin tim atau komunitasmu lebih siap menggunakan AI?
                </h2>
                <p className="mt-3 text-[15px] leading-[1.7] text-charcoal-ink/80">
                  RuangAI membantu kampus, sekolah, komunitas, dan perusahaan mengenal serta mempraktikkan AI melalui webinar dan workshop tatap muka yang disesuaikan dengan kebutuhan tim.
                </p>
              </div>
              <Link
                href="/tentang-kami#organisasi"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-cerulean-deep px-6 py-3 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
              >
                <span>Diskusikan kebutuhan</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* 9. FAQ ACCORDION */}
        <FaqAccordion />

        {/* 10. CLOSING CTA BANNER */}
        <section id="kontak" className="bg-pure-white pb-20 pt-4">
          <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
            <div
              data-reveal="banner"
              className="flex flex-col justify-between gap-6 rounded-[24px] bg-cerulean-deep p-8 text-pure-white sm:p-11 lg:flex-row lg:items-center"
            >
              <div className="max-w-[780px]">
                <h2 className="text-2xl font-bold leading-[1.25] tracking-[-0.02em] sm:text-[32px]">
                  Mulai belajar AI lewat sesi yang paling
                  <br className="hidden lg:inline" /> dekat dengan kebutuhan kerjamu.
                </h2>
                <p className="mt-3 text-[15px] leading-[1.7] text-soft-mist">
                  Lihat seluruh jadwal yang tersedia dan mulai pengalaman belajar AI praktis bersama RuangAI by CODEPOLITAN.
                </p>
              </div>
              <Link
                href="/events"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-3 text-sm font-semibold text-pure-white shadow-[0_8px_22px_rgba(249,110,43,0.3)] transition-colors hover:bg-tangerine-deep"
              >
                <span>Jelajahi semua event</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
          </main>
        </LandingMotionChoreographer>

        <SiteFooter />
      </div>
    </SmoothScroll>
  );
}
