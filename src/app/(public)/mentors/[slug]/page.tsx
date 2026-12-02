import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  ExternalLink,
  Globe,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { EventCard } from "@/components/public/EventCard";
import { getMentorBySlug } from "@/lib/mentors";
import { getPublishedEvents } from "@/lib/events";
import { getAuthStatus } from "@/lib/auth-status";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface MentorDetailPageProps {
  params: Promise<{ slug: string }>;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export async function generateMetadata({
  params,
}: MentorDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const mentor = await getMentorBySlug(slug);
  if (!mentor) {
    return { title: "Mentor tidak ditemukan" };
  }
  return {
    title: `${mentor.name} | Mentor RuangAI`,
    description: mentor.bio,
  };
}

export default async function MentorDetailPage({
  params,
}: MentorDetailPageProps) {
  const { slug } = await params;
  const [mentor, { events }, auth] = await Promise.all([
    getMentorBySlug(slug),
    getPublishedEvents(),
    getAuthStatus(),
  ]);

  if (!mentor) {
    notFound();
  }

  const mentorEvents = events.filter((ev) => {
    if (ev.mentor_ids?.includes(mentor.id)) return true;
    if (ev.mentor_id && ev.mentor_id === mentor.id) return true;
    if (ev.speaker_name) {
      const names = ev.speaker_name
        .split(",")
        .map((n) => n.trim().toLowerCase());
      if (names.includes(mentor.name.trim().toLowerCase())) return true;
    }
    return false;
  });

  const socialLinks = [
    mentor.linkedin_url
      ? { label: "LinkedIn", href: mentor.linkedin_url }
      : null,
    mentor.instagram_url
      ? { label: "Instagram", href: mentor.instagram_url }
      : null,
    mentor.website_url
      ? { label: "Website", href: mentor.website_url }
      : null,
  ].filter(Boolean) as Array<{ label: string; href: string }>;

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader
        isSignedIn={auth.isSignedIn}
        supabaseReady={isSupabaseConfigured()}
      />

      <main id="main-content" tabIndex={-1}>
        <section className="border-b border-[#e8e5dd] bg-[#eef7fb] py-10 lg:py-14">
          <div className="mx-auto max-w-[1120px] px-6 lg:px-8">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke jadwal event</span>
            </Link>

            <div className="mt-7 flex flex-col gap-6 rounded-2xl border border-[#dce6ec] bg-pure-white p-6 shadow-[0_10px_30px_rgba(45,110,142,0.08)] sm:flex-row sm:items-start sm:p-8">
              {mentor.avatar_url ? (
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-soft-mist bg-soft-mist sm:h-28 sm:w-28">
                  <Image
                    src={mentor.avatar_url}
                    alt={mentor.name}
                    fill
                    sizes="112px"
                    className="object-cover object-top"
                  />
                </div>
              ) : (
                <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-soft-mist text-2xl font-bold text-cerulean-deep sm:h-28 sm:w-28">
                  {getInitials(mentor.name)}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
                  Mentor RuangAI
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-3xl">
                  {mentor.name}
                </h1>
                <p className="mt-1 text-base font-medium text-slate-body">
                  {mentor.role}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-body">
                  {mentor.organization ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2
                        className="h-4 w-4 text-cerulean-deep"
                        aria-hidden="true"
                      />
                      <span>{mentor.organization}</span>
                    </span>
                  ) : null}
                  {mentor.experience ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase
                        className="h-4 w-4 text-tangerine-deep"
                        aria-hidden="true"
                      />
                      <span>{mentor.experience}</span>
                    </span>
                  ) : null}
                </div>

                <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-charcoal-ink">
                  {mentor.bio}
                </p>

                {mentor.expertise.length > 0 ? (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {mentor.expertise.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-[#edf7fc] px-3.5 py-1 text-xs font-semibold text-cerulean-deep"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : null}

                {socialLinks.length > 0 ? (
                  <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-whisper-border pt-4">
                    {socialLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dce1e7] bg-pure-white px-4 py-2 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
                      >
                        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{link.label}</span>
                        <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1120px] px-6 py-12 lg:px-8 lg:py-16">
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink">
            Event bersama {mentor.name}
          </h2>
          <p className="mt-1.5 text-sm text-slate-body">
            Sesi webinar, bootcamp, dan workshop yang dipandu oleh mentor ini.
          </p>

          {mentorEvents.length > 0 ? (
            <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {mentorEvents.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
          ) : (
            <div className="mt-7 rounded-xl border border-[#e6e3db] bg-pure-white px-6 py-12 text-center text-sm text-slate-body">
              Belum ada jadwal event aktif bersama mentor ini saat ini.
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
