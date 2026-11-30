import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  Globe,
  MapPin,
  FileText,
  PlayCircle,
  Award,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SAMPLE_EVENTS } from "@/lib/sample-events";
import {
  formatEventDate,
  formatEventTime,
  formatRupiah,
  getCategoryLabel,
} from "@/lib/format";
import type { EventRecord } from "@/types/database";

async function loadUpcomingEvents(): Promise<{
  events: EventRecord[];
  source: "supabase" | "sample";
}> {
  if (!isSupabaseConfigured()) {
    return { events: SAMPLE_EVENTS, source: "sample" };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .select(
        `
        id, slug, title, subtitle, description, category, format, status,
        banner_url, start_at, end_at, registration_closes_at, learning_points,
        speaker_name, speaker_role, speaker_avatar_url, meeting_platform,
        venue_name, venue_city, venue_address, maps_url, completed_at,
        tiers:event_tiers (
          id, event_id, name, price, quota, seats_reserved, benefits,
          includes_materials, includes_recording, sort_order
        )
      `,
      )
      .eq("status", "published")
      .order("start_at", { ascending: true })
      .limit(6);

    if (error || !data || data.length === 0) {
      return { events: SAMPLE_EVENTS, source: "sample" };
    }

    return { events: data as unknown as EventRecord[], source: "supabase" };
  } catch {
    return { events: SAMPLE_EVENTS, source: "sample" };
  }
}

export default async function HomePage() {
  const { events } = await loadUpcomingEvents();

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader />

      <main id="main-content">
        {/* Hero Section (Persuade Mode) */}
        <section className="mx-auto max-w-[1160px] px-6 pb-16 pt-14 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="text-4xl font-extrabold leading-[1.04] tracking-[-0.04em] text-charcoal-ink sm:text-5xl lg:text-[58px]">
                Belajar AI praktis lewat event online dan tatap muka.
              </h1>
              <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-slate-body sm:text-lg">
                Ikuti webinar, bootcamp, AI Update, hingga workshop offline bersama praktisi RuangAI by CODEPOLITAN. Daftar cepat dengan akun Google, akses materi PDF, tonton rekaman, dan dapatkan sertifikat partisipasi langsung di satu dashboard.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#katalog"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-3.5 text-sm font-bold text-pure-white shadow-[var(--shadow-cta)] transition-all hover:-translate-y-0.5 hover:bg-tangerine-deep"
                >
                  <span>Jelajahi Event</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link
                  href="/login"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-soft-mist px-6 py-3.5 text-sm font-bold text-cerulean-deep transition-colors hover:bg-cerulean-sky/40"
                >
                  <span>Lanjutkan dengan Google</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-whisper-border bg-pure-white p-6 shadow-[var(--shadow-card)] sm:p-7">
                <div className="flex items-center justify-between border-b border-whisper-border pb-4">
                  <span className="text-sm font-bold text-charcoal-ink">
                    Semua Aset Belajar di Satu Tempat
                  </span>
                  <span className="rounded-full bg-soft-mist px-3 py-1 text-xs font-bold text-cerulean-deep">
                    Ruang Peserta
                  </span>
                </div>

                <ul className="mt-5 space-y-4">
                  <li className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-soft-mist text-cerulean-deep">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-charcoal-ink">
                        Unduh Materi PDF Terproteksi
                      </p>
                      <p className="text-sm text-slate-body">
                        Slide dan workbook sesi siap diunduh aman dari dashboard peserta.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-soft-apricot text-tangerine-deep">
                      <PlayCircle className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-charcoal-ink">
                        Rekaman Sesi Terintegrasi
                      </p>
                      <p className="text-sm text-slate-body">
                        Ulangi materi kapan saja langsung melalui pemutar video di ruang event.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-status-success-bg text-status-success">
                      <Award className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-charcoal-ink">
                        Sertifikat Partisipasi Otomatis
                      </p>
                      <p className="text-sm text-slate-body">
                        Terbuka otomatis saat event selesai lengkap dengan tautan verifikasi unik.
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Event Catalog Preview Band */}
        <section
          id="katalog"
          className="border-y border-whisper-border bg-pure-white py-16 lg:py-24"
        >
          <div className="mx-auto max-w-[1160px] px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-3xl font-extrabold tracking-[-0.035em] text-charcoal-ink sm:text-4xl">
                  Event yang Akan Datang
                </h2>
                <p className="mt-2.5 max-w-[56ch] text-[15px] text-slate-body">
                  Pilih sesi online interaktif atau workshop tatap muka sesuai kebutuhan praktik AI kamu.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-mist px-3 py-1 text-xs font-bold text-cerulean-deep">
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  ONLINE
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-apricot px-3 py-1 text-xs font-bold text-tangerine-deep">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  OFFLINE
                </span>
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const lowestPrice =
                  event.tiers && event.tiers.length > 0
                    ? Math.min(...event.tiers.map((t) => t.price))
                    : 0;
                const isOnline = event.format === "online";

                return (
                  <article
                    key={event.id}
                    className="flex flex-col justify-between overflow-hidden rounded-lg border border-whisper-border bg-pure-white p-4 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
                  >
                    <div>
                      <div
                        className={`flex h-40 flex-col justify-between rounded-md p-4 ${
                          isOnline ? "bg-soft-mist/60" : "bg-soft-apricot/75"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase ${
                              isOnline
                                ? "bg-pure-white text-cerulean-deep"
                                : "bg-pure-white text-tangerine-deep"
                            }`}
                          >
                            {isOnline ? (
                              <Globe className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                            )}
                            {isOnline ? "Online" : "Offline"}
                          </span>

                          <span className="rounded-full bg-pure-white/85 px-2.5 py-1 text-[11px] font-bold tracking-wider text-charcoal-ink uppercase">
                            {getCategoryLabel(event.category)}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-charcoal-ink/80">
                          {isOnline
                            ? (event.meeting_platform ?? "Live Online Session")
                            : `${event.venue_name ?? "Lokasi Tatap Muka"} · ${event.venue_city ?? "Indonesia"}`}
                        </p>
                      </div>

                      <div className="px-1 pt-4">
                        <h3 className="line-clamp-2 text-lg font-bold leading-snug text-charcoal-ink">
                          {event.title}
                        </h3>
                        {event.subtitle ? (
                          <p className="mt-2 line-clamp-2 text-sm text-slate-body">
                            {event.subtitle}
                          </p>
                        ) : null}

                        <dl className="mt-4 space-y-1.5 text-xs font-medium text-slate-body">
                          <div className="flex items-center gap-2">
                            <Calendar
                              className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
                              aria-hidden="true"
                            />
                            <dt className="sr-only">Tanggal</dt>
                            <dd>{formatEventDate(event.start_at)}</dd>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock
                              className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
                              aria-hidden="true"
                            />
                            <dt className="sr-only">Waktu</dt>
                            <dd className="tabular-nums">
                              {formatEventTime(event.start_at)}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-whisper-border px-1 pt-4">
                      <div>
                        <span className="block text-[11px] font-medium text-slate-body">
                          Mulai dari
                        </span>
                        <span className="tabular-nums text-base font-extrabold text-charcoal-ink">
                          {formatRupiah(lowestPrice)}
                        </span>
                      </div>

                      <Link
                        href={`/login?next=${encodeURIComponent(`/events/${event.slug}`)}`}
                        aria-label={`Daftar ${event.title}`}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-4 py-2 text-xs font-bold text-pure-white transition-colors hover:bg-tangerine-deep"
                      >
                        <span>Daftar</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Learning Pathways Band */}
        <section
          id="jalur-belajar"
          className="mx-auto max-w-[1160px] px-6 py-16 lg:px-8 lg:py-24"
        >
          <h2 className="text-3xl font-extrabold tracking-[-0.035em] text-charcoal-ink sm:text-4xl">
            Belajar dari yang paling kamu butuhkan
          </h2>
          <p className="mt-2.5 max-w-[58ch] text-[15px] text-slate-body">
            Setiap event RuangAI disusun terarah mengikuti empat tahap penguasaan AI agar langsung relevan dengan pekerjaanmu.
          </p>

          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: "Understand AI",
                desc: "Pahami cara kerja AI generatif, peluang nyata, dan batasan penggunaannya secara tepat.",
              },
              {
                name: "Use AI",
                desc: "Kuasai pola prompt dan alat bantu AI harian untuk riset, dokumen, dan komunikasi.",
              },
              {
                name: "Apply AI",
                desc: "Rangkai workflow kerja berulang agar produktivitas tim meningkat konsisten.",
              },
              {
                name: "Create with AI",
                desc: "Hasilkan konten kreatif, aplikasi ringan, dan solusi nyata berbasis kebutuhanmu.",
              },
            ].map((stage, idx) => (
              <li
                key={stage.name}
                className="rounded-lg border border-whisper-border bg-pure-white p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-soft-mist text-xs font-extrabold tabular-nums text-cerulean-deep">
                  {idx + 1}
                </span>
                <h3 className="mt-4 text-lg font-bold text-charcoal-ink">
                  {stage.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-body">
                  {stage.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-whisper-border bg-pure-white py-10">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-4 px-6 text-sm text-slate-body sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} RuangAI by CODEPOLITAN. Seluruh hak cipta dilindungi.</p>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-cerulean-deep">
              Dashboard Peserta
            </Link>
            <Link href="/admin" className="hover:text-cerulean-deep">
              Panel Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
