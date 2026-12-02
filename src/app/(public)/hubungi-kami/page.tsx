import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Clock,
  ExternalLink,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { ContactFormClient } from "@/components/public/ContactFormClient";
import {
  buildWhatsAppCsUrl,
  WHATSAPP_CS_DISPLAY,
  WHATSAPP_CS_NAME,
} from "@/lib/contacts";
import { getAuthStatus } from "@/lib/auth-status";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description:
    "Hubungi tim RuangAI by CODEPOLITAN lewat WhatsApp, email temanrai@codepolitan.com, atau form pesan untuk jadwal event, layanan korporat, dan bantuan peserta.",
};

const QUICK_FAQS = [
  {
    q: "Berapa lama tim RuangAI membalas pesan saya?",
    a: "Pesan lewat WhatsApp biasanya dibalas dalam beberapa menit hingga maksimal 2 jam di jam kerja. Untuk email atau form, tim kami membalas maksimal 1 hari kerja.",
  },
  {
    q: "Bagaimana jika kantor atau kampus ingin mendaftarkan banyak peserta sekaligus?",
    a: "Kamu cukup sebutkan jumlah peserta dan event yang diminati lewat form atau email ke temanrai@codepolitan.com. Kami bantu buatkan invoice kolektif dan akses pendaftaran sekaligus.",
  },
  {
    q: "Saya kesulitan mengunduh materi PDF atau klaim sertifikat, harus ke mana?",
    a: "Langsung hubungi WhatsApp Admin dengan menyertakan email akun kamu dan nama eventnya. Tim kami akan bantu cek akses kelas kamu sampai beres.",
  },
  {
    q: "Apakah RuangAI menerima permintaan Corporate Training atau Konsultan AI?",
    a: "Ya! Kamu bisa lihat detail layanan Konsultan Implementasi AI dan Corporate Training di halaman Layanan lalu jadwalkan obrolan singkat bersama tim kami.",
  },
];

export default async function HubungiKamiPage() {
  const auth = await getAuthStatus();

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader
        isSignedIn={auth.isSignedIn}
        supabaseReady={isSupabaseConfigured()}
      />

      <main id="main-content" tabIndex={-1}>
        {/* Calm Header */}
        <section className="border-b border-[#e8e5dd] bg-[#eef7fb] py-12 lg:py-16">
          <div className="mx-auto max-w-[1220px] px-6 lg:px-8">
            <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
              Hubungi Kami
            </p>
            <h1 className="mt-2.5 text-3xl font-bold leading-[1.18] tracking-[-0.025em] text-charcoal-ink sm:text-4xl lg:text-[42px]">
              Ada yang ingin ditanyakan? Tim kami siap bantu.
            </h1>
            <p className="mt-3 max-w-[66ch] text-[15.5px] leading-[1.7] text-slate-body">
              Mau tanya jadwal kelas yang paling cocok, daftar bareng kantor, kolaborasi kampus, atau butuh bantuan soal tiket dan sertifikat, pilih saja cara kontak yang paling nyaman buat kamu.
            </p>
          </div>
        </section>

        {/* Main Content Grid */}
        <section className="mx-auto max-w-[1220px] px-6 py-12 lg:px-8 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left 5 Columns: Direct Channels + Studio Info */}
            <div className="space-y-4 lg:col-span-5">
              <a
                href={buildWhatsAppCsUrl(
                  "Halo Kak Vira, saya ingin bertanya tentang program RuangAI.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-4 rounded-2xl border border-[#e6e3db] bg-pure-white p-5 transition-colors hover:border-cerulean-sky"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-soft-apricot text-tangerine-deep">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold text-charcoal-ink group-hover:text-cerulean-deep">
                    WhatsApp Admin ({WHATSAPP_CS_NAME})
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal-ink">
                    {WHATSAPP_CS_DISPLAY}
                  </p>
                  <p className="mt-1 text-xs text-slate-body">
                    Respon tercepat untuk pertanyaan pendaftaran, tiket, dan konsultasi kelas.
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-tangerine-deep">
                    <span>Chat {WHATSAPP_CS_NAME} sekarang</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </a>

              <a
                href="mailto:temanrai@codepolitan.com"
                className="group flex items-start gap-4 rounded-2xl border border-[#e6e3db] bg-pure-white p-5 transition-colors hover:border-cerulean-sky"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-soft-mist text-cerulean-deep">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold text-charcoal-ink group-hover:text-cerulean-deep">
                    Email Inquiries
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-cerulean-deep">
                    temanrai@codepolitan.com
                  </p>
                  <p className="mt-1 text-xs text-slate-body">
                    Untuk proposal kerja sama, Corporate Training, Konsultan AI, atau invoice kolektif kantor.
                  </p>
                </div>
              </a>

              <div className="space-y-4 rounded-2xl border border-[#e6e3db] bg-pure-white p-5">
                <div className="flex items-start gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-soft-mist text-cerulean-deep">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-charcoal-ink">
                      Studio & Kantor CODEPOLITAN
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
                      Jl. Sangkuriang No.8, Padasuka, Kec. Cimahi Tengah, Kota Cimahi, Jawa Barat 40526
                    </p>
                    <a
                      href="https://maps.google.com/?q=Jl.+Sangkuriang+No.8,+Padasuka,+Kec.+Cimahi+Tengah,+Kota+Cimahi,+Jawa+Barat+40526"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-cerulean-deep hover:underline"
                    >
                      <span>Buka di Google Maps</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-whisper-border pt-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-soft-apricot text-tangerine-deep">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-charcoal-ink">
                      Jam layanan admin
                    </p>
                    <p className="mt-0.5 text-xs text-slate-body">
                      Senin – Jumat, 09.00 – 17.00 WIB
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-whisper-border pt-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-soft-mist text-cerulean-deep">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-charcoal-ink">
                      Butuh Konsultan AI atau Corporate Training?
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
                      Pelajari paket lengkap layanan organisasi kami di halaman{" "}
                      <Link
                        href="/layanan"
                        className="font-semibold text-cerulean-deep underline"
                      >
                        Layanan RuangAI
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 7 Columns: Friendly Contact Form */}
            <div className="lg:col-span-7">
              <ContactFormClient />
            </div>
          </div>

          {/* Quick FAQ Section (standard helpful section on Contact page) */}
          <div className="mt-14 border-t border-[#e8e5dd] pt-12">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-cerulean-deep" aria-hidden="true" />
              <h2 className="text-xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-2xl">
                Pertanyaan yang sering ditanyakan
              </h2>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {QUICK_FAQS.map((item) => (
                <article
                  key={item.q}
                  className="rounded-2xl border border-[#e6e3db] bg-pure-white p-5"
                >
                  <h3 className="text-sm font-bold text-charcoal-ink sm:text-base">
                    {item.q}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-body">
                    {item.a}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
