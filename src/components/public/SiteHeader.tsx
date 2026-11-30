"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { GoogleGIcon, LoginModal } from "@/components/auth/LoginModal";

const NAV_ITEMS = [
  { href: "/#journey", label: "Jalur Belajar", sectionId: "journey" },
  { href: "/#webinar", label: "Event Online", sectionId: "webinar" },
  { href: "/#offline", label: "Workshop Offline", sectionId: "offline" },
  { href: "/#ai-update", label: "AI Update", sectionId: "ai-update" },
  { href: "/events", label: "Katalog" },
  { href: "/tentang-kami", label: "Tentang Kami" },
];

interface SiteHeaderProps {
  isSignedIn?: boolean;
  supabaseReady?: boolean;
}

export function SiteHeader({
  isSignedIn = false,
  supabaseReady = false,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection(null);
      return;
    }

    const sectionIds = NAV_ITEMS.map((item) => item.sectionId).filter(
      (id): id is string => Boolean(id),
    );
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));

    function handleTopReset() {
      if (window.scrollY < 260) {
        setActiveSection(null);
      }
    }
    window.addEventListener("scroll", handleTopReset, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleTopReset);
    };
  }, [pathname]);

  function isItemActive(item: (typeof NAV_ITEMS)[number]) {
    if (item.sectionId) {
      return pathname === "/" && activeSection === item.sectionId;
    }
    return (
      pathname === item.href || pathname.startsWith(`${item.href}/`)
    );
  }

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-50 px-4 pt-3 sm:px-6 lg:px-8">
        <div className="pointer-events-auto mx-auto flex h-[68px] max-w-[1380px] items-center justify-between gap-4 rounded-full border border-[#e5e2da]/95 bg-pure-white/88 px-4 shadow-[0_10px_32px_rgba(45,110,142,0.09)] backdrop-blur-md sm:px-6">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center"
            aria-current={pathname === "/" ? "page" : undefined}
          >
            <Image
              src="/images/logo.png"
              alt="RuangAI by CODEPOLITAN"
              width={216}
              height={56}
              priority
              className="h-10 w-auto sm:h-11"
            />
          </Link>

          <nav aria-label="Utama" className="hidden items-center lg:flex">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const isCurrent = isItemActive(item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (item.sectionId) {
                          setActiveSection(item.sectionId);
                        }
                      }}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold transition-[background-color,color,box-shadow] duration-150 ${
                        isCurrent
                          ? "bg-[#e2f1f8] text-cerulean-deep shadow-[inset_0_0_0_1px_rgba(45,110,142,0.16)]"
                          : "text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
                      }`}
                    >
                      {isCurrent ? (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-vibrant-tangerine"
                        />
                      ) : null}
                      <span>{item.label}</span>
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
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#dce1e7] bg-pure-white px-4 text-sm font-semibold text-charcoal-ink shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-[border-color,background-color] duration-150 hover:border-cerulean-sky hover:bg-[#f6fbfe]"
              >
                <GoogleGIcon className="h-4 w-4" />
                <span>Masuk</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-menu"
            className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border border-[#e3e0d8] bg-warm-alabaster/70 text-charcoal-ink transition-colors hover:bg-soft-mist/60 lg:hidden"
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
            className="pointer-events-auto mx-auto mt-2.5 max-w-[1380px] rounded-[24px] border border-[#e5e2da] bg-pure-white/95 p-5 shadow-[0_18px_42px_rgba(45,110,142,0.12)] backdrop-blur-md lg:hidden"
          >
            <ul className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const isCurrent = isItemActive(item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (item.sectionId) {
                          setActiveSection(item.sectionId);
                        }
                        setMobileOpen(false);
                      }}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                        isCurrent
                          ? "bg-[#e2f1f8] text-cerulean-deep"
                          : "text-charcoal-ink hover:bg-warm-alabaster hover:text-cerulean-deep"
                      }`}
                    >
                      {isCurrent ? (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-vibrant-tangerine"
                        />
                      ) : null}
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 border-t border-whisper-border pt-4">
              {isSignedIn ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 w-full items-center justify-center rounded-full bg-cerulean-deep px-5 py-2.5 text-sm font-bold text-pure-white transition-colors hover:bg-charcoal-ink"
                >
                  Buka Dashboard Saya
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setLoginOpen(true);
                  }}
                  className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#dce1e7] bg-pure-white px-5 py-2.5 text-sm font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:bg-[#f6fbfe]"
                >
                  <GoogleGIcon className="h-4 w-4" />
                  <span>Masuk</span>
                </button>
              )}
            </div>
          </nav>
        ) : null}
      </header>

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        supabaseReady={supabaseReady}
      />
    </>
  );
}
