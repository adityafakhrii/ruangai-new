import Image from "next/image";
import Link from "next/link";
import { SOCIAL_LINKS } from "@/lib/contacts";

type SocialId = (typeof SOCIAL_LINKS)[number]["id"];

function SocialBrandIcon({ id }: { id: SocialId }) {
  switch (id) {
    case "ig-ruangai":
    case "ig-codepolitan":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[18px] w-[18px]"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "wa-channel":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-[18px] w-[18px]"
          aria-hidden="true"
        >
          <path d="M12.04 2a9.9 9.9 0 0 0-8.44 15.1L2 22l5.05-1.56A9.9 9.9 0 1 0 12.04 2Zm5.78 14.07c-.24.68-1.42 1.3-1.96 1.38-.5.07-1.13.1-1.83-.12-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.2-4.97-4.4-.15-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.83 2.02.9 2.17.07.14.12.31.02.5-.1.19-.14.31-.29.48-.15.17-.3.38-.43.51-.15.15-.3.3-.13.6.17.29.75 1.24 1.61 2 1.11.99 2.04 1.3 2.34 1.45.29.14.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.08.12.08.7-.16 1.38Z" />
        </svg>
      );
    case "telegram":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-[18px] w-[18px]"
          aria-hidden="true"
        >
          <path d="M21.94 4.66a1.1 1.1 0 0 0-1.14-.17L2.96 11.42a1.05 1.05 0 0 0 .06 1.97l4.52 1.46 1.72 5.4c.16.5.78.68 1.17.34l2.48-2.14 4.72 3.47a1.1 1.1 0 0 0 1.73-.66l3-15.42a1.1 1.1 0 0 0-.42-1.18Zm-4.27 3.74-8.45 7.5-.33 3.1-1.14-3.75 9.92-6.85Z" />
        </svg>
      );
    case "discord":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-[18px] w-[18px]"
          aria-hidden="true"
        >
          <path d="M20.32 4.37a19.8 19.8 0 0 0-4.93-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.26a18.3 18.3 0 0 0-5.4 0c-.17-.4-.41-.88-.63-1.26a.08.08 0 0 0-.08-.04 19.7 19.7 0 0 0-4.92 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.05 19.9 19.9 0 0 0 6.02 3.03.08.08 0 0 0 .08-.03c.46-.63.88-1.29 1.23-1.99a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.08.08 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.08.08 0 0 1 .08.01c.12.1.24.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.23 1.99a.08.08 0 0 0 .08.03 19.8 19.8 0 0 0 6.03-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.96 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-[18px] w-[18px]"
          aria-hidden="true"
        >
          <path d="M23.12 7.22a2.98 2.98 0 0 0-2.1-2.11C19.17 4.6 12 4.6 12 4.6s-7.17 0-9.02.51a2.98 2.98 0 0 0-2.1 2.11C.38 9.09.38 12 .38 12s0 2.91.5 4.78a2.98 2.98 0 0 0 2.1 2.11c1.85.51 9.02.51 9.02.51s7.17 0 9.02-.51a2.98 2.98 0 0 0 2.1-2.11c.5-1.87.5-4.78.5-4.78s0-2.91-.5-4.78ZM9.65 15.2V8.8L15.72 12l-6.07 3.2Z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-[18px] w-[18px]"
          aria-hidden="true"
        >
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.88-2.88c.31 0 .6.05.88.14V9.4a6.33 6.33 0 0 0-.88-.06A6.34 6.34 0 1 0 15.83 15.7V8.76a8.2 8.2 0 0 0 4.77 1.52V6.84c-.34 0-.68-.05-1.01-.15Z" />
        </svg>
      );
  }
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[#e8e5dd] bg-pure-white">
      <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo.png"
                alt="RuangAI by CODEPOLITAN"
                width={200}
                height={52}
                className="h-12 w-auto"
              />
            </Link>
            <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-slate-body">
              Program pembelajaran dan jadwal event AI praktis secara online maupun tatap muka dari ekosistem pendidikan teknologi CODEPOLITAN.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-charcoal-ink">
              Program
            </h2>
            <ul className="mt-2.5 space-y-0.5 text-sm text-slate-body">
              <li>
                <Link
                  href="/events"
                  className="inline-flex min-h-10 items-center transition-colors hover:text-cerulean-deep"
                >
                  Semua event
                </Link>
              </li>
              <li>
                <Link
                  href="/events?format=online"
                  className="inline-flex min-h-10 items-center transition-colors hover:text-cerulean-deep"
                >
                  Event online
                </Link>
              </li>
              <li>
                <Link
                  href="/events?format=offline"
                  className="inline-flex min-h-10 items-center transition-colors hover:text-cerulean-deep"
                >
                  Workshop tatap muka
                </Link>
              </li>
              <li>
                <Link
                  href="/ai-update"
                  className="inline-flex min-h-10 items-center transition-colors hover:text-cerulean-deep"
                >
                  AI Update mingguan
                </Link>
              </li>
              <li>
                <Link
                  href="/layanan"
                  className="inline-flex min-h-10 items-center transition-colors hover:text-cerulean-deep"
                >
                  Layanan &amp; Corporate Training
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-charcoal-ink">
              RuangAI
            </h2>
            <ul className="mt-2.5 space-y-0.5 text-sm text-slate-body">
              <li>
                <Link
                  href="/tentang-kami"
                  className="inline-flex min-h-10 items-center transition-colors hover:text-cerulean-deep"
                >
                  Tentang kami
                </Link>
              </li>
              <li>
                <Link
                  href="/hubungi-kami"
                  className="inline-flex min-h-10 items-center transition-colors hover:text-cerulean-deep"
                >
                  Hubungi kami
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-10 items-center transition-colors hover:text-cerulean-deep"
                >
                  Dashboard peserta
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="inline-flex min-h-10 items-center transition-colors hover:text-cerulean-deep"
                >
                  Masuk dengan Google
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-charcoal-ink">
              Komunitas &amp; Sosmed
            </h2>
            <ul className="mt-3.5 flex flex-wrap items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => {
                const miniTag =
                  item.id === "ig-ruangai"
                    ? "AI"
                    : item.id === "ig-codepolitan"
                      ? "CP"
                      : null;

                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      title={item.label}
                      className="group relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e7e4dc] bg-warm-alabaster/70 text-charcoal-ink/85 transition-all hover:-translate-y-0.5 hover:border-cerulean-sky hover:bg-soft-mist/45 hover:text-cerulean-deep hover:shadow-sm"
                    >
                      <SocialBrandIcon id={item.id} />
                      {miniTag ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1 -top-1 rounded bg-charcoal-ink px-1 text-[8px] font-bold leading-[13px] text-pure-white transition-colors group-hover:bg-cerulean-deep"
                        >
                          {miniTag}
                        </span>
                      ) : null}
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg bg-charcoal-ink px-2.5 py-1 text-[11px] font-medium text-pure-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        {item.label}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-whisper-border pt-6 text-sm text-slate-body sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} RuangAI by CODEPOLITAN</p>
          <p>
            Jl. Sangkuriang No.8, Padasuka, Kec. Cimahi Tengah, Kota Cimahi, Jawa Barat 40526
          </p>
        </div>
      </div>
    </footer>
  );
}
