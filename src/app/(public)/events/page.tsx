import type { Metadata } from "next";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { EventCatalogClient } from "@/components/public/EventCatalogClient";
import { getPublishedEvents } from "@/lib/events";
import { getAuthStatus } from "@/lib/auth-status";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { EventCategory, EventFormat } from "@/types/database";

export const metadata: Metadata = {
  title: "Katalog Event",
  description:
    "Temukan jadwal webinar, bootcamp, AI Update, dan workshop tatap muka RuangAI by CODEPOLITAN.",
};

interface EventsPageProps {
  searchParams: Promise<{ format?: string; category?: string }>;
}

const VALID_FORMATS = new Set<EventFormat>(["online", "offline"]);
const VALID_CATEGORIES = new Set<EventCategory>([
  "webinar",
  "bootcamp",
  "ai_update",
  "workshop",
]);

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const [params, { events }, auth] = await Promise.all([
    searchParams,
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
        <div className="max-w-[640px]">
          <h1 className="text-3xl font-bold tracking-[-0.035em] text-charcoal-ink sm:text-4xl">
            Katalog event RuangAI
          </h1>
          <p className="mt-2.5 text-base text-slate-body">
            Saring berdasarkan format online atau tatap muka, kategori program, maupun ketersediaan kursi.
          </p>
        </div>

        <div className="mt-8">
          <EventCatalogClient
            events={events}
            initialFormat={initialFormat}
            initialCategory={initialCategory}
          />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
