"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/events", label: "Katalog event" },
  { href: "/tentang-kami", label: "Tentang kami" },
  { href: "/dashboard", label: "Dashboard" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#ece9e1] bg-warm-alabaster/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[76px] max-w-[1160px] items-center justify-between gap-6 px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <Image
            src="/images/logo.png"
            alt="RuangAI by CODEPOLITAN"
            width={166}
            height={44}
            priority
            className="h-9 w-auto"
          />
        </Link>

        <nav aria-label="Utama" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const isCurrent =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`text-[15px] font-medium transition-colors duration-150 ${
                      isCurrent
                        ? "font-semibold text-cerulean-deep underline decoration-2 underline-offset-8"
                        : "text-slate-body hover:text-charcoal-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/admin"
            className="text-sm font-medium text-slate-body transition-colors duration-150 hover:text-charcoal-ink"
          >
            Admin
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-vibrant-tangerine px-5 py-2 text-sm font-semibold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep"
          >
            Masuk dengan Google
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-site-menu"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[#e3e0d8] bg-pure-white text-charcoal-ink transition-colors hover:bg-warm-alabaster md:hidden"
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
          className="border-t border-[#ece9e1] bg-pure-white px-6 py-5 md:hidden"
        >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isCurrent = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-sm px-3 py-2.5 text-[15px] font-medium transition-colors ${
                      isCurrent
                        ? "bg-soft-mist/45 font-semibold text-cerulean-deep"
                        : "text-charcoal-ink hover:bg-warm-alabaster"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="block rounded-sm px-3 py-2.5 text-[15px] font-medium text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
              >
                Panel admin
              </Link>
            </li>
          </ul>
          <div className="mt-4 border-t border-whisper-border pt-4">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-11 w-full items-center justify-center rounded-full bg-vibrant-tangerine px-5 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
            >
              Masuk dengan Google
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
