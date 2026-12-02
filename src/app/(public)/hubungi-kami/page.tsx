import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { ContactFormClient } from "@/components/public/ContactFormClient";
import { getAuthStatus } from "@/lib/auth-status";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description:
    "Hubungi tim RuangAI by CODEPOLITAN untuk pertanyaan jadwal event, pendaftaran tim, kolaborasi kampus, maupun bantuan peserta.",
};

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
              Mau tanya jadwal kelas yang paling cocok, daftar kolektif bareng kantor, atau butuh bantuan soal tiket dan sertifikat, silakan pilih kanal yang paling nyaman buat kamu.
            </p>
          </div>
        </section>

        {/* Main Content Grid */}
        <section className="mx-auto max-w-[1220px] px-6 py-12 lg:px-8 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left 5 Columns: Direct Channels */}
            <div className="space-y-4 lg:col-span-5">
              <a
                href="https://wa.me/62895324105731?text=Halo%20tim%20RuangAI%2C%20saya%20ingin%20bertanya%20tentang%20event%20RuangAI."
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-4 rounded-2xl border border-[#e6e3db] bg-pure-white p-5 transition-colors hover:border-cerulean-sky"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-soft-apricot text-tangerine-deep">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold text-charcoal-ink group-hover:text-cerulean-deep">
                    WhatsApp Admin RuangAI
                  </p>
                  <p className="mt-0.5 text-sm text-slate-body">
                    Respon tercepat untuk pertanyaan pendaftaran, tiket, dan konsultasi kelas.
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-tangerine-deep">
                    <span>Chat WhatsApp sekarang</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </a>

              <a
                href="mailto:halo@ruangai.id"
                className="group flex items-start gap-4 rounded-2xl border border-[#e6e3db] bg-pure-white p-5 transition-colors hover:border-cerulean-sky"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-soft-mist text-cerulean-deep">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold text-charcoal-ink group-hover:text-cerulean-deep">
                    Email Resmi
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-cerulean-deep">
                    halo@ruangai.id
                  </p>
                  <p className="mt-1 text-xs text-slate-body">
                    Cocok untuk pengiriman proposal kerja sama, permintaan invoice kantor, atau media partner.
                  </p>
                </div>
              </a>

              <div className="rounded-2xl border border-[#e6e3db] bg-pure-white p-5 space-y-4">
                <div className="flex items-start gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-soft-mist text-cerulean-deep">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-charcoal-ink">
                      Studio & Kantor CODEPOLITAN
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
                      Jl. Cisitu Indah VI No. 6, Dago, Coblong, Kota Bandung, Jawa Barat 40135
                    </p>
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
                      In-House Training & Kolaborasi
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-body">
                      Ingin menyelenggarakan workshop AI khusus untuk tim perusahaan, sekolah, atau kampus? Kenali ekosistem kami lebih dekat di{" "}
                      <Link
                        href="/tentang-kami"
                        className="font-semibold text-cerulean-deep underline"
                      >
                        Tentang Kami
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 7 Columns: Contact Form */}
            <div className="lg:col-span-7">
              <ContactFormClient />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
