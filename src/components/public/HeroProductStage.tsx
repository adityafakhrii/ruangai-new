"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  FileText,
  MapPin,
  PlayCircle,
  Video,
} from "lucide-react";
import {
  formatEventDate,
  formatEventTime,
  formatRupiah,
  getCategoryLabel,
} from "@/lib/format";
import { getLowestTierPrice } from "@/lib/event-utils";
import type { EventRecord } from "@/types/database";

interface HeroProductStageProps {
  events: EventRecord[];
}

export function HeroProductStage({ events }: HeroProductStageProps) {
  const [activeTab, setActiveTab] = useState<"schedule" | "workspace">(
    "schedule",
  );
  const featured = events.slice(0, 3);

  return (
    <div className="mt-12 overflow-hidden rounded-xl border border-[#e6e3db] bg-pure-white shadow-[var(--shadow-card)]">
      {/* Top toolbar of the product stage */}
      <div className="flex flex-col justify-between gap-3 border-b border-whisper-border px-6 py-4 sm:flex-row sm:items-center">
        <div
          role="tablist"
          aria-label="Pratinjau platform RuangAI"
          className="inline-flex rounded-full bg-warm-alabaster p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "schedule"}
            onClick={() => setActiveTab("schedule")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
              activeTab === "schedule"
                ? "bg-pure-white font-semibold text-charcoal-ink shadow-xs"
                : "text-slate-body hover:text-charcoal-ink"
            }`}
          >
            Jadwal terdekat
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "workspace"}
            onClick={() => setActiveTab("workspace")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
              activeTab === "workspace"
                ? "bg-pure-white font-semibold text-charcoal-ink shadow-xs"
                : "text-slate-body hover:text-charcoal-ink"
            }`}
          >
            Ruang belajar peserta
          </button>
        </div>

        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
        >
          <span>Lihat seluruh katalog</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      {activeTab === "schedule" ? (
        <div role="tabpanel" className="divide-y divide-whisper-border">
          {featured.map((event) => {
            const isOnline = event.format === "online";
            const lowestPrice = getLowestTierPrice(event);
            return (
              <div
                key={event.id}
                className="flex flex-col justify-between gap-4 px-6 py-5 transition-colors duration-150 hover:bg-warm-alabaster/50 md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="inline-flex items-center gap-2 font-medium text-charcoal-ink">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${
                          isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                        }`}
                      />
                      <span>{isOnline ? "Online" : "Offline"}</span>
                    </span>
                    <span className="text-slate-body">
                      {getCategoryLabel(event.category)}
                    </span>
                    <span className="text-cool-stone" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-body">
                      {isOnline ? (
                        <Video
                          className="h-4 w-4 text-cerulean-deep"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : (
                        <MapPin
                          className="h-4 w-4 text-tangerine-deep"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                      {isOnline
                        ? (event.meeting_platform ?? "Zoom Meeting")
                        : (event.venue_city ?? "Tatap muka")}
                    </span>
                  </div>

                  <h2 className="mt-1.5 text-[17px] font-semibold text-charcoal-ink">
                    <Link
                      href={`/events/${event.slug}`}
                      className="transition-colors hover:text-cerulean-deep"
                    >
                      {event.title}
                    </Link>
                  </h2>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-6 md:justify-end">
                  <div className="text-sm text-slate-body md:text-right">
                    <p className="font-medium text-charcoal-ink">
                      {formatEventDate(event.start_at)}
                    </p>
                    <p className="tabular-nums">{formatEventTime(event.start_at)}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span
                      className={`tabular-nums text-sm font-semibold ${
                        lowestPrice === 0
                          ? "text-status-success"
                          : "text-charcoal-ink"
                      }`}
                    >
                      {lowestPrice === 0 ? "Gratis" : formatRupiah(lowestPrice)}
                    </span>
                    <Link
                      href={`/events/${event.slug}`}
                      aria-label={`Lihat detail ${event.title}`}
                      className="inline-flex min-h-9 items-center rounded-full border border-[#dce3e8] bg-pure-white px-4 py-1.5 text-sm font-semibold text-charcoal-ink transition-colors hover:border-cerulean-deep hover:text-cerulean-deep"
                    >
                      Detail
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          role="tabpanel"
          className="grid divide-y divide-whisper-border md:grid-cols-3 md:divide-x md:divide-y-0"
        >
          <div className="p-6">
            <FileText
              className="h-5 w-5 text-cerulean-deep"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
              Materi PDF terproteksi
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-body">
              Slide, contoh prompt, dan workbook tersedia langsung di ruang event segera setelah pembayaran terkonfirmasi.
            </p>
          </div>
          <div className="p-6">
            <PlayCircle
              className="h-5 w-5 text-cerulean-deep"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
              Rekaman sesi di dashboard
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-body">
              Tonton ulang demonstrasi dan tanya jawab langsung dari ruang event tanpa perlu mencari tautan terpisah.
            </p>
          </div>
          <div className="p-6">
            <Award
              className="h-5 w-5 text-status-success"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-charcoal-ink">
              Sertifikat partisipasi otomatis
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-body">
              Begitu acara selesai, sertifikat PDF atas namamu langsung terbuka beserta tautan verifikasi publik.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
