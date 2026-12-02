import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Video,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { EventCard } from "@/components/public/EventCard";
import { EventCountdown } from "@/components/public/EventCountdown";
import { EventDetailPurchase } from "@/components/public/EventDetailPurchase";
import { getEventBySlug, getPublishedEvents } from "@/lib/events";
import { findMentorsForEvent } from "@/lib/mentors";
import { getEventBannerUrl } from "@/lib/event-utils";
import { getAuthStatus } from "@/lib/auth-status";
import { getParticipantProfile } from "@/lib/participant";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  formatEventDate,
  formatEventTime,
  getCategoryLabel,
} from "@/lib/format";

interface EventDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tier?: string; autoCheckout?: string }>;
}

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return { title: "Event tidak ditemukan" };
  }

  return {
    title: event.title,
    description: event.subtitle ?? event.description,
    openGraph: {
      title: `${event.title} | RuangAI by CODEPOLITAN`,
      description: event.subtitle ?? event.description,
      type: "website",
    },
  };
}

export default async function EventDetailPage({
  params,
  searchParams,
}: EventDetailPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const [{ events: allEvents }, auth, mentors] = await Promise.all([
    getPublishedEvents(),
    getAuthStatus(),
    findMentorsForEvent(event),
  ]);
  const participantProfile = auth.isSignedIn
    ? (await getParticipantProfile()).profile
    : null;
  const relatedEvents = allEvents
    .filter((item) => item.slug !== event.slug)
    .slice(0, 3);
  const isOnline = event.format === "online";
  const posterSrc = getEventBannerUrl(event);

  return (
    <div className="min-h-screen bg-warm-alabaster pb-24">
      <SiteHeader
        isSignedIn={auth.isSignedIn}
        supabaseReady={isSupabaseConfigured()}
      />

      <main id="main-content" tabIndex={-1}>
        {/* Calm format-tinted header band */}
        <section
          className={`border-b border-[#e8e5dd] py-10 lg:py-14 ${
            isOnline ? "bg-[#eef7fb]" : "bg-[#fff2eb]"
          }`}
        >
          <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-base font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Kembali ke jadwal event</span>
            </Link>

            <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base">
                  <span className="inline-flex items-center gap-2 font-semibold text-charcoal-ink">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 rounded-full ${
                        isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                      }`}
                    />
                    <span>{isOnline ? "Event online" : "Workshop tatap muka"}</span>
                  </span>
                  <span className="text-cool-stone" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-medium text-slate-body">
                    {getCategoryLabel(event.category)}
                  </span>
                  <span className="text-cool-stone" aria-hidden="true">
                    ·
                  </span>
                  <EventCountdown targetIso={event.start_at} />
                </div>

                <h1 className="mt-3 max-w-[780px] text-3xl font-bold leading-[1.18] tracking-[-0.02em] text-charcoal-ink sm:text-4xl lg:text-[44px]">
                  {event.title}
                </h1>

                {event.subtitle ? (
                  <p className="mt-4 max-w-[58ch] text-lg leading-[1.6] text-slate-body sm:text-[21px]">
                    {event.subtitle}
                  </p>
                ) : null}
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[16/9] overflow-hidden rounded-[20px] border border-charcoal-ink/10 bg-pure-white shadow-[0_14px_34px_rgba(45,110,142,0.12)]">
                  <Image
                    src={posterSrc}
                    alt={event.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Highlighted Schedule & Location Cards */}
            <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-4 rounded-2xl border border-charcoal-ink/10 bg-pure-white p-4 shadow-[0_8px_24px_rgba(45,110,142,0.07)] sm:p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-soft-mist text-cerulean-deep">
                  <Calendar
                    className="h-5 w-5"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <dt className="text-sm font-semibold text-cerulean-deep">
                    Tanggal
                  </dt>
                  <dd className="mt-1 text-lg font-bold leading-snug text-charcoal-ink sm:text-xl">
                    {formatEventDate(event.start_at)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-charcoal-ink/10 bg-pure-white p-4 shadow-[0_8px_24px_rgba(45,110,142,0.07)] sm:p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-soft-apricot text-tangerine-deep">
                  <Clock
                    className="h-5 w-5"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <dt className="text-sm font-semibold text-tangerine-deep">
                    Waktu
                  </dt>
                  <dd className="mt-1 tabular-nums text-lg font-bold leading-snug text-charcoal-ink sm:text-xl">
                    {formatEventTime(event.start_at)}{" "}
                    <span className="font-medium text-slate-body">-</span>{" "}
                    <span className="whitespace-nowrap">
                      {formatEventTime(event.end_at)}
                    </span>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-charcoal-ink/10 bg-pure-white p-4 shadow-[0_8px_24px_rgba(45,110,142,0.07)] sm:p-5">
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
                    isOnline
                      ? "bg-soft-mist text-cerulean-deep"
                      : "bg-soft-apricot text-tangerine-deep"
                  }`}
                >
                  {isOnline ? (
                    <Video
                      className="h-5 w-5"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  ) : (
                    <MapPin
                      className="h-5 w-5"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  )}
                </span>
                <div className="min-w-0">
                  <dt
                    className={`text-sm font-semibold ${
                      isOnline ? "text-cerulean-deep" : "text-tangerine-deep"
                    }`}
                  >
                    {isOnline ? "Platform" : "Lokasi"}
                  </dt>
                  <dd className="mt-1 text-lg font-bold leading-snug text-charcoal-ink sm:text-xl">
                    {isOnline ? (
                      <>{event.meeting_platform ?? "Zoom Meeting"}</>
                    ) : (
                      <>
                        {event.venue_name}, {event.venue_city}
                        {event.venue_address ? (
                          <span className="mt-0.5 block text-sm font-normal text-slate-body">
                            {event.venue_address}
                          </span>
                        ) : null}
                        {event.maps_url ? (
                          <a
                            href={event.maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-cerulean-deep hover:text-charcoal-ink"
                          >
                            <span>Buka di Google Maps</span>
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </a>
                        ) : null}
                      </>
                    )}
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </section>

        {/* Main Content & Sticky Checkout */}
        <section className="mx-auto max-w-[1380px] px-6 py-12 lg:px-8 lg:py-16">
          <EventDetailPurchase
            event={event}
            mentors={mentors}
            initialTierId={query.tier}
            isSignedIn={auth.isSignedIn}
            supabaseReady={isSupabaseConfigured()}
            autoCheckout={query.autoCheckout === "1"}
            participantProfile={
              participantProfile
                ? {
                    full_name: participantProfile.full_name,
                    email: participantProfile.email,
                    whatsapp_number: participantProfile.whatsapp_number,
                  }
                : null
            }
          />
        </section>

        {/* Related Upcoming Events */}
        {relatedEvents.length > 0 ? (
          <section className="border-t border-[#e8e5dd] bg-pure-white py-16 lg:py-20">
            <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-charcoal-ink">
                Event RuangAI lainnya
              </h2>
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedEvents.map((item) => (
                  <EventCard key={item.id} event={item} />
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}
