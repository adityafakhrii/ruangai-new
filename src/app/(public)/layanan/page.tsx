import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  Cpu,
  Mail,
  MessageCircle,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { TrustedPartnersMarquee } from "@/components/public/TrustedPartnersMarquee";
import {
  buildWhatsAppCsUrl,
  WHATSAPP_CS_DISPLAY,
  WHATSAPP_CS_NAME,
} from "@/lib/contacts";
import { getAuthStatus } from "@/lib/auth-status";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Layanan",
  description:
    "Layanan Konsultan Implementasi AI dan Corporate Training dari RuangAI by CODEPOLITAN untuk perusahaan, institusi, dan organisasi.",
};

const SERVICES = [
  {
    id: "konsultan-ai",
    badge: "Untuk Perusahaan & Tim Operasional",
    title: "Konsultan Implementasi AI",
    subtitle:
      "Bantu organisasi kamu memetakan alur kerja yang paling tepat diotomatisasi hingga implementasi nyata yang langsung dipakai tim.",
    icon: Cpu,
    tint: "bg-soft-mist text-cerulean-deep",
    borderAccent: "hover:border-cerulean-sky",
    points: [
      "Audit alur kerja tim untuk menemukan titik efisiensi terbesar",
      "Perancangan arsitektur otomasi workflow dan AI agent internal",
      "Pendampingan implementasi dari prototipe hingga siap digunakan",
      "Penyusunan panduan penggunaan AI yang aman dan menjaga privasi data",
    ],
    inquirySubject: "Inquiry Konsultan Implementasi AI - RuangAI",
    waText:
      "Halo tim RuangAI, saya ingin berdiskusi mengenai layanan Konsultan Implementasi AI untuk tim/perusahaan kami.",
  },
  {
    id: "corporate-training",
    badge: "In-House · Online & Tatap Muka",
    title: "Corporate Training",
    subtitle:
      "Program pelatihan AI praktis yang disesuaikan dengan bidang kerja tiap divisi agar seluruh tim makin produktif dan percaya diri memakai AI.",
    icon: Users,
    tint: "bg-soft-apricot text-tangerine-deep",
    borderAccent: "hover:border-vibrant-tangerine/50",
    points: [
      "Kurikulum disesuaikan kebutuhan divisi marketing, HR, operasional, hingga IT",
      "Sesi praktik langsung memakai studi kasus nyata dari perusahaan kamu",
      "Pilihan format fleksibel: workshop tatap muka di kantor atau sesi online",
      "Dilengkapi modul PDF, kumpulan prompt kerja, rekaman sesi, dan sertifikat",
    ],
    inquirySubject: "Inquiry Corporate Training AI - RuangAI",
    waText:
      "Halo tim RuangAI, saya ingin berdiskusi mengenai program Corporate Training AI untuk perusahaan/instansi kami.",
  },
];

export default async function LayananPage() {
  const auth = await getAuthStatus();

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader
        isSignedIn={auth.isSignedIn}
        supabaseReady={isSupabaseConfigured()}
      />

      <main id="main-content" tabIndex={-1}>
        {/* Hero */}
        <section className="border-b border-[#e8e5dd] bg-[#eef7fb] py-14 lg:py-20">
          <div className="mx-auto max-w-[1220px] px-6 lg:px-8">
            <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
              Layanan RuangAI by CODEPOLITAN
            </p>
            <h1 className="mt-3 max-w-[24ch] text-3xl font-bold leading-[1.18] tracking-[-0.025em] text-charcoal-ink sm:text-4xl lg:text-[44px]">
              Bawa pemanfaatan AI yang nyata ke dalam tim dan perusahaan kamu.
            </h1>
            <p className="mt-4 max-w-[64ch] text-[15.5px] leading-[1.75] text-slate-body">
              Selain event publik, RuangAI membantu perusahaan, institusi pemerintah, kampus, dan komunitas mengadopsi AI secara terarah lewat layanan konsultasi implementasi maupun pelatihan korporat yang langsung bisa dipraktikkan.
            </p>
          </div>
        </section>

        {/* Two Core Services */}
        <section className="mx-auto max-w-[1220px] px-6 py-14 lg:px-8 lg:py-20">
          <div className="grid gap-6 lg:grid-cols-2">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <article
                  key={svc.id}
                  id={svc.id}
                  className={`flex h-full flex-col rounded-[24px] border border-[#e6e3db] bg-pure-white p-7 shadow-[0_6px_24px_rgba(45,110,142,0.05)] transition-colors sm:p-8 ${svc.borderAccent}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={`grid h-13 w-13 shrink-0 place-items-center rounded-2xl ${svc.tint}`}
                    >
                      <Icon className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-warm-alabaster px-3 py-1 text-xs font-semibold text-slate-body">
                      {svc.badge}
                    </span>
                  </div>

                  <h2 className="mt-5 text-2xl font-bold tracking-[-0.02em] text-charcoal-ink">
                    {svc.title}
                  </h2>
                  <p className="mt-2.5 text-[15px] leading-[1.7] text-slate-body">
                    {svc.subtitle}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-whisper-border pt-6">
                    {svc.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-charcoal-ink"
                      >
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-soft-mist text-cerulean-deep">
                          <Check className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                    <a
                      href={buildWhatsAppCsUrl(svc.waText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-vibrant-tangerine px-5 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Chat {WHATSAPP_CS_NAME} via WhatsApp</span>
                    </a>
                    <a
                      href={`mailto:temanrai@codepolitan.com?subject=${encodeURIComponent(svc.inquirySubject)}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#dce1e7] bg-pure-white px-5 py-2.5 text-sm font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Kirim email</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Partner & Client Collaboration Marquee */}
        <TrustedPartnersMarquee
          eyebrow="Telah Bekerja Sama Dengan"
          heading="Dipercaya perusahaan global, nasional, hingga institusi di Indonesia."
          description="Lebih dari 10 tahun kami berkolaborasi dengan berbagai perusahaan teknologi, organisasi, dan institusi pemerintah dalam menghadirkan pelatihan serta implementasi yang berdampak bagi talenta digital Indonesia."
          className="border-y border-[#ece9e1] bg-pure-white py-14 lg:py-16"
        />

        {/* Highlighted Ask for Inquiries Banner */}
        <section className="mx-auto max-w-[1220px] px-6 py-14 lg:px-8 lg:py-18">
          <div
            aria-labelledby="inquiries-heading"
            className="overflow-hidden rounded-[26px] border border-cerulean-deep/20 bg-cerulean-deep p-5 text-pure-white shadow-[0_18px_46px_rgba(45,110,142,0.2)] sm:p-10"
          >
            <div className="grid grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-pure-white/15 px-3.5 py-1 text-xs font-semibold text-[#eaf6fb]">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask for Inquiries</span>
                </span>
                <h2
                  id="inquiries-heading"
                  className="mt-3.5 text-2xl font-bold leading-snug tracking-[-0.02em] sm:text-3xl"
                >
                  Siap merancang program AI khusus untuk tim atau organisasi kamu?
                </h2>
                <p className="mt-2.5 max-w-[54ch] text-sm leading-relaxed text-[#e1f1f8] sm:text-[15px]">
                  Ceritakan kebutuhan pelatihan atau rencana implementasi AI di organisasi kamu. Tim kami akan bantu menyusun silabus, estimasi jadwal, serta proposal yang paling sesuai.
                </p>
              </div>

              <div className="min-w-0 space-y-3 lg:col-span-5">
                <a
                  href="mailto:temanrai@codepolitan.com?subject=Inquiry%20Layanan%20RuangAI"
                  className="flex min-w-0 items-center justify-between gap-3 rounded-2xl bg-pure-white px-4 py-3.5 text-charcoal-ink transition-colors hover:bg-warm-alabaster sm:px-5 sm:py-4"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-soft-mist text-cerulean-deep">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-slate-body">
                        Email Inquiries
                      </span>
                      <span className="block truncate text-sm font-bold text-cerulean-deep">
                        temanrai@codepolitan.com
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-cerulean-deep" aria-hidden="true" />
                </a>

                <a
                  href={buildWhatsAppCsUrl(
                    "Halo Kak Vira, saya ingin bertanya tentang layanan Konsultan AI / Corporate Training.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center justify-between gap-3 rounded-2xl bg-vibrant-tangerine px-4 py-3.5 text-pure-white transition-colors hover:bg-tangerine-deep sm:px-5 sm:py-4"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pure-white/20 text-pure-white">
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-medium leading-snug text-pure-white/90">
                        WhatsApp · {WHATSAPP_CS_DISPLAY}
                      </span>
                      <span className="block truncate text-sm font-bold">
                        Hubungi {WHATSAPP_CS_NAME} via WhatsApp
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>

                <div className="pt-1 text-center lg:text-left">
                  <Link
                    href="/hubungi-kami"
                    className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-[#eaf6fb] underline hover:text-pure-white"
                  >
                    <span>Atau kirim pesan lewat halaman Hubungi Kami</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
