import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import {
  EventCatalogClient,
  type PricingFilter,
} from "@/components/public/EventCatalogClient";
import { getPublishedEvents } from "@/lib/events";
import { getAuthStatus } from "@/lib/auth-status";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { EventCategory, EventFormat } from "@/types/database";

export const metadata: Metadata = {
  title: "Jadwal Event",
  description:
    "Temukan jadwal webinar dan workshop online maupun tatap muka RuangAI by CODEPOLITAN.",
};

interface EventsPageProps {
  searchParams: Promise<{ format?: string; category?: string; pricing?: string }>;
}

const VALID_FORMATS = new Set<EventFormat>(["online", "offline"]);
const VALID_PRICINGS = new Set<PricingFilter>(["free", "paid"]);
const VALID_CATEGORIES = new Set<EventCategory>(["webinar", "workshop"]);

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const params = await searchParams;
  if (params.category === "ai_update") {
    redirect("/ai-update");
  }

  const [{ events }, auth] = await Promise.all([
    getPublishedEvents(),
    getAuthStatus(),
  ]);

  const initialFormat =
    params.format && VALID_FORMATS.has(params.format as EventFormat)
      ? (params.format as EventFormat)
      : "all";

  const initialCategory =
    params.category && VALID_CATEGORIES.has(params.category as EventCategory)
      ? (params.category as EventCategory)
      : "all";

  const initialPricing =
    params.pricing && VALID_PRICINGS.has(params.pricing as PricingFilter)
      ? (params.pricing as PricingFilter)
      : "all";

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader
        isSignedIn={auth.isSignedIn}
        supabaseReady={isSupabaseConfigured()}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-[1380px] px-6 py-12 lg:px-8 lg:py-16"
      >
        <div>
          <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
            Jadwal & Pendaftaran
          </p>
          <h1 className="mt-2 text-3xl font-bold leading-[1.2] tracking-[-0.02em] text-charcoal-ink sm:text-[38px]">
            Jadwal Event RuangAI
          </h1>
          <p className="mt-3 text-[15px] leading-[1.7] text-slate-body">
            Saring berdasarkan format online atau tatap muka, kategori program, maupun ketersediaan kursi.
          </p>
        </div>

        <div className="mt-8">
          <EventCatalogClient
            events={events}
            initialFormat={initialFormat}
            initialCategory={initialCategory}
            initialPricing={initialPricing}
          />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
