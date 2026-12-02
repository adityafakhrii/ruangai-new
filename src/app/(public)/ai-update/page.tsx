import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Radio } from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { AiUpdateShowcase } from "@/components/public/AiUpdateShowcase";
import {
  DEFAULT_AI_UPDATE_YOUTUBE_URL,
  getPublishedAiUpdates,
} from "@/lib/ai-updates";
import { getAuthStatus } from "@/lib/auth-status";
import { getParticipantProfile } from "@/lib/participant";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "AI Update Mingguan",
  description:
    "Jadwal dan arsip rekaman YouTube Live AI Update gratis bersama RuangAI by CODEPOLITAN.",
};

interface AiUpdatePageProps {
  searchParams: Promise<{ watchAi?: string }>;
}

export default async function AiUpdatePage({ searchParams }: AiUpdatePageProps) {
  const [params, { upcoming, completed }, auth] = await Promise.all([
    searchParams,
    getPublishedAiUpdates(),
    getAuthStatus(),
  ]);

  const participant = auth.isSignedIn ? await getParticipantProfile() : null;
  const onboardingCompleted = Boolean(participant?.profile.onboarding_completed);

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader
        isSignedIn={auth.isSignedIn}
        supabaseReady={isSupabaseConfigured()}
      />

      <main id="main-content" tabIndex={-1}>
        <section className="border-b border-[#e8e5dd] bg-[#eef7fb] py-12 lg:py-16">
          <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>

            <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-cerulean-deep">
                  <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>YouTube Live Mingguan · Gratis</span>
                </p>
                <h1 className="mt-2 text-3xl font-bold leading-[1.18] tracking-[-0.02em] text-charcoal-ink sm:text-[40px]">
                  AI Update RuangAI
                </h1>
                <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.7] text-slate-body">
                  Kabar AI terbaru, bedah tools pilihan, dan demo praktik tiap pekan secara langsung dan gratis di YouTube CODEPOLITAN.
                </p>
              </div>

              <a
                href={DEFAULT_AI_UPDATE_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-2.5 text-sm font-semibold text-pure-white shadow-[0_8px_20px_rgba(249,110,43,0.2)] transition-colors hover:bg-tangerine-deep"
              >
                <span>Kunjungi YouTube CODEPOLITAN</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1380px] px-6 py-12 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
                Jadwal Siaran Berikutnya
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-charcoal-ink">
                Ikuti Live YouTube Bersama Praktisi
              </h2>
            </div>
          </div>

          <AiUpdateShowcase
            upcoming={upcoming}
            completed={completed}
            isSignedIn={auth.isSignedIn}
            onboardingCompleted={onboardingCompleted}
            initialProfile={participant?.profile ?? null}
            supabaseReady={isSupabaseConfigured()}
            initialWatchAiId={params.watchAi}
            showCompletedSection
            maxCompleted={12}
          />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
