"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/#journey", label: "Jalur Belajar" },
  { href: "/#webinar", label: "Event Online" },
  { href: "/#offline", label: "Workshop Offline" },
  { href: "/#ai-update", label: "AI Update" },
  { href: "/events", label: "Katalog" },
  { href: "/tentang-kami", label: "Tentang Kami" },
];

interface SiteHeaderProps {
  isSignedIn?: boolean;
}

export function SiteHeader({ isSignedIn = false }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8e5dd] bg-warm-alabaster/92 backdrop-blur-md">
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

        <nav aria-label="Utama" className="hidden items-center gap-6 lg:flex">
          <ul className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isCurrent =
                item.href !== "/" &&
                !item.href.startsWith("/#") &&
                (pathname === item.href ||
                  pathname.startsWith(`${item.href}/`));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`text-[13.5px] font-semibold transition-colors duration-150 ${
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

        <div className="hidden items-center gap-3 lg:flex">
          {isSignedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-cerulean-deep px-5 py-2 text-xs font-bold text-pure-white transition-colors duration-150 hover:bg-charcoal-ink"
            >
              <span>Dashboard Saya</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-vibrant-tangerine px-5 py-2 text-xs font-bold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep"
            >
              <span>Masuk dengan Google</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-site-menu"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[#e3e0d8] bg-pure-white text-charcoal-ink transition-colors hover:bg-warm-alabaster lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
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
          className="border-t border-[#e8e5dd] bg-pure-white px-6 py-5 lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-sm px-3 py-2.5 text-sm font-semibold text-charcoal-ink hover:bg-warm-alabaster hover:text-cerulean-deep"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-whisper-border pt-4">
            <Link
              href={isSignedIn ? "/dashboard" : "/login"}
              onClick={() => setMobileOpen(false)}
              className={`flex min-h-11 w-full items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold text-pure-white transition-colors ${
                isSignedIn
                  ? "bg-cerulean-deep hover:bg-charcoal-ink"
                  : "bg-vibrant-tangerine hover:bg-tangerine-deep"
              }`}
            >
              {isSignedIn ? "Buka Dashboard Saya" : "Masuk dengan Google"}
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
