"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/#katalog", label: "Katalog Event" },
  { href: "/#jalur-belajar", label: "Jalur Belajar" },
  { href: "/dashboard", label: "Dashboard Peserta" },
  { href: "/admin", label: "Panel Admin" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-whisper-border bg-warm-alabaster/90 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1160px] items-center justify-between gap-6 px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <Image
            src="/images/logo.png"
            alt="RuangAI by CODEPOLITAN"
            width={162}
            height={42}
            priority
            className="h-9 w-auto"
          />
        </Link>

        <nav aria-label="Utama" className="hidden items-center gap-7 md:flex">
          <ul className="flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isCurrent = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`text-sm font-semibold transition-colors ${
                      isCurrent
                        ? "text-cerulean-deep underline decoration-2 underline-offset-8"
                        : "text-slate-body hover:text-cerulean-deep"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-vibrant-tangerine px-5 py-2.5 text-sm font-bold text-pure-white shadow-[var(--shadow-cta)] transition-all hover:-translate-y-0.5 hover:bg-tangerine-deep"
          >
            Masuk dengan Google
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-site-menu"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-whisper-border bg-pure-white text-charcoal-ink md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
          <span className="sr-only">
            {mobileOpen ? "Tutup menu" : "Buka menu"}
          </span>
        </button>
      </div>

      {mobileOpen ? (
        <nav
          id="mobile-site-menu"
          aria-label="Menu seluler"
          className="border-t border-whisper-border bg-pure-white px-6 py-5 md:hidden"
        >
          <ul className="space-y-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-sm font-semibold text-charcoal-ink hover:bg-warm-alabaster hover:text-cerulean-deep"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-whisper-border pt-4">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-11 w-full items-center justify-center rounded-full bg-vibrant-tangerine px-5 py-3 text-sm font-bold text-pure-white hover:bg-tangerine-deep"
            >
              Masuk dengan Google
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
