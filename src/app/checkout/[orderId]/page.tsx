import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { CheckoutSimulator } from "@/components/checkout/CheckoutSimulator";
import { OnboardingWizard } from "@/components/dashboard/OnboardingWizard";
import { getAuthStatus } from "@/lib/auth-status";
import { getCheckoutOrder } from "@/lib/checkout";
import { getParticipantProfile } from "@/lib/participant";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Checkout Pembayaran",
  description:
    "Selesaikan pembayaran pendaftaran event RuangAI by CODEPOLITAN.",
};

interface CheckoutPageProps {
  params: Promise<{ orderId: string }>;
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { orderId } = await params;
  const [orderView, auth, participantData] = await Promise.all([
    getCheckoutOrder(orderId),
    getAuthStatus(),
    getParticipantProfile(),
  ]);

  if (!orderView) {
    notFound();
  }

  const needsOnboarding =
    auth.isSignedIn && !participantData.profile.onboarding_completed;

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader
        isSignedIn={auth.isSignedIn}
        supabaseReady={isSupabaseConfigured()}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-[1220px] px-6 py-10 lg:px-8 lg:py-12"
      >
        {needsOnboarding ? (
          <OnboardingWizard
            initialProfile={participantData.profile}
            contextLabel={`Lengkapi data singkat ini satu kali sebelum melanjutkan pembayaran untuk ${orderView.event.title}.`}
          />
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <Link
                href={`/events/${orderView.event.slug}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Kembali ke detail event</span>
              </Link>

              <nav aria-label="Tahapan pendaftaran">
                <ol className="flex items-center gap-2 text-xs text-slate-body">
                  <li>1. Pilih paket</li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="step" className="font-semibold text-charcoal-ink">
                    2. Pembayaran
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>3. Ruang peserta</li>
                </ol>
              </nav>
            </div>

            <h1 className="mb-6 text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
              Selesaikan pembayaran
            </h1>

            <CheckoutSimulator initial={orderView} />
          </>
        )}
      </main>
    </div>
  );
}
