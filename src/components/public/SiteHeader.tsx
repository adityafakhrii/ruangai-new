"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { GoogleGIcon, LoginModal } from "@/components/auth/LoginModal";

const EVENT_DROPDOWN_ITEMS = [
  {
    href: "/events",
    label: "Webinar & Workshop",
  },
  {
    href: "/ai-update",
    label: "AI Update Mingguan",
  },
];

const NAV_ITEMS = [
  { href: "/#journey", label: "Mulai Belajar", sectionId: "journey" },
  { href: "/events", label: "Jadwal Event", hasDropdown: true },
  { href: "/layanan", label: "Layanan" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/hubungi-kami", label: "Hubungi Kami" },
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
  const [eventMenuOpen, setEventMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  function openEventDropdown() {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setEventMenuOpen(true);
  }

  function scheduleCloseEventDropdown() {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setEventMenuOpen(false);
    }, 120);
  }

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setEventMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!eventMenuOpen) return;

    function handleOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setEventMenuOpen(false);
      }
    }

    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setEventMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [eventMenuOpen]);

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
    if (item.hasDropdown) {
      return (
        pathname === "/events" ||
        pathname.startsWith("/events/") ||
        pathname === "/ai-update" ||
        pathname.startsWith("/ai-update/")
      );
    }
    if (item.sectionId) {
      return pathname === "/" && activeSection === item.sectionId;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#e8e5dd] bg-warm-alabaster/92 backdrop-blur-md">
        <div className="mx-auto flex h-[82px] max-w-[1380px] items-center justify-between gap-6 px-6 lg:px-8">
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
              className="h-11 w-auto sm:h-12"
            />
          </Link>

          <nav aria-label="Utama" className="hidden items-center lg:flex">
            <ul className="flex items-center gap-7">
              {NAV_ITEMS.map((item) => {
                const isCurrent = isItemActive(item);
                if (item.hasDropdown) {
                  return (
                    <li
                      key={item.href}
                      ref={dropdownRef}
                      onMouseEnter={openEventDropdown}
                      onMouseLeave={scheduleCloseEventDropdown}
                      className="relative"
                    >
                      <Link
                        href={item.href}
                        aria-expanded={eventMenuOpen}
                        aria-haspopup="menu"
                        onFocus={openEventDropdown}
                        onClick={() => setEventMenuOpen(false)}
                        className={`group relative inline-flex items-center gap-1 py-1 text-[13.5px] font-semibold transition-colors duration-200 ${
                          isCurrent || eventMenuOpen
                            ? "text-cerulean-deep"
                            : "text-slate-body hover:text-charcoal-ink"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            eventMenuOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 -bottom-1 h-[2.5px] origin-left rounded-full transition-transform duration-200 ease-out ${
                            isCurrent
                              ? "scale-x-100 bg-vibrant-tangerine"
                              : "scale-x-0 bg-cerulean-sky group-hover:scale-x-100"
                          }`}
                        />
                      </Link>

                      {eventMenuOpen ? (
                        <div className="absolute left-0 top-full z-40 pt-3">
                          <div
                            role="menu"
                            aria-label="Submenu jadwal event"
                            className="min-w-[200px] rounded-2xl border border-[#e6e3db] bg-pure-white px-4 py-2.5 shadow-[0_18px_42px_rgba(34,44,52,0.13)]"
                          >
                            {EVENT_DROPDOWN_ITEMS.map((sub) => {
                              const subActive =
                                pathname === sub.href ||
                                pathname.startsWith(`${sub.href}/`);
                              return (
                                <Link
                                  key={sub.href}
                                  role="menuitem"
                                  href={sub.href}
                                  onClick={() => setEventMenuOpen(false)}
                                  className={`group/sub block py-2 text-[13.5px] font-semibold transition-colors duration-200 ${
                                    subActive
                                      ? "text-cerulean-deep"
                                      : "text-slate-body hover:text-charcoal-ink"
                                  }`}
                                >
                                  <span className="relative inline-block py-0.5">
                                    {sub.label}
                                    <span
                                      aria-hidden="true"
                                      className={`absolute inset-x-0 -bottom-0.5 h-[2.5px] origin-left rounded-full transition-transform duration-200 ease-out ${
                                        subActive
                                          ? "scale-x-100 bg-vibrant-tangerine"
                                          : "scale-x-0 bg-cerulean-sky group-hover/sub:scale-x-100"
                                      }`}
                                    />
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                    </li>
                  );
                }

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
                      className={`group relative inline-flex py-1 text-[13.5px] font-semibold transition-colors duration-200 ${
                        isCurrent
                          ? "text-cerulean-deep"
                          : "text-slate-body hover:text-charcoal-ink"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 -bottom-1 h-[2.5px] origin-left rounded-full transition-transform duration-200 ease-out ${
                          isCurrent
                            ? "scale-x-100 bg-vibrant-tangerine"
                            : "scale-x-0 bg-cerulean-sky group-hover:scale-x-100"
                        }`}
                      />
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
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border border-[#e3e0d8] bg-pure-white text-charcoal-ink transition-colors hover:bg-warm-alabaster lg:hidden"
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
              {NAV_ITEMS.map((item) => {
                if (item.hasDropdown) {
                  return (
                    <li key={item.href} className="space-y-1 py-1">
                      <span className="block px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-body">
                        {item.label}
                      </span>
                      {EVENT_DROPDOWN_ITEMS.map((sub) => {
                        const subActive =
                          pathname === sub.href ||
                          pathname.startsWith(`${sub.href}/`);
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            aria-current={subActive ? "page" : undefined}
                            className={`block rounded-sm py-2 pl-6 pr-3 text-sm font-semibold transition-colors ${
                              subActive
                                ? "bg-[#eef7fb] text-cerulean-deep"
                                : "text-charcoal-ink hover:bg-warm-alabaster hover:text-cerulean-deep"
                            }`}
                          >
                            {sub.label}
                          </Link>
                        );
                      })}
                    </li>
                  );
                }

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
                      className={`block rounded-sm px-3 py-2.5 text-sm font-semibold transition-colors ${
                        isCurrent
                          ? "bg-[#eef7fb] text-cerulean-deep"
                          : "text-charcoal-ink hover:bg-warm-alabaster hover:text-cerulean-deep"
                      }`}
                    >
                      {item.label}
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
