"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  Compass,
  LogOut,
  Menu,
  Receipt,
  RotateCcw,
  ShieldCheck,
  UserCircle,
  X,
} from "lucide-react";
import { resetDemoStateAction, signOutAction } from "@/app/actions/auth";
import { buildWhatsAppCsUrl, WHATSAPP_CS_NAME } from "@/lib/contacts";

const PARTICIPANT_NAV = [
  { href: "/dashboard", label: "Event saya", icon: CalendarCheck, exact: true },
  {
    href: "/dashboard/transactions",
    label: "Riwayat transaksi",
    icon: Receipt,
    exact: false,
  },
  {
    href: "/dashboard/profile",
    label: "Profil & sertifikat",
    icon: UserCircle,
    exact: false,
  },
];

interface DashboardShellProps {
  children: React.ReactNode;
  userName?: string;
  userEmail?: string;
  showAdminShortcut?: boolean;
}

export function DashboardShell({
  children,
  userName = "Peserta RuangAI",
  userEmail = "Mode pratinjau lokal",
  showAdminShortcut = false,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const effectivePath = pendingHref ?? pathname;

  function isActive(href: string, exact: boolean) {
    if (exact) {
      return effectivePath === href || effectivePath.startsWith("/dashboard/events/");
    }
    return effectivePath === href || effectivePath.startsWith(`${href}/`);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-pure-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-whisper-border px-5">
          <Link href="/dashboard" className="inline-flex items-center gap-2.5">
            <Image
              src="/images/logo.png"
              alt="RuangAI by CODEPOLITAN"
              width={168}
              height={44}
              priority
              className="h-10 w-auto"
            />
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink lg:hidden"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            <span className="sr-only">Tutup navigasi</span>
          </button>
        </div>

        <nav aria-label="Menu peserta" className="px-3 py-5">
          <ul className="space-y-1">
            {PARTICIPANT_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={true}
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      setPendingHref(item.href);
                      setDrawerOpen(false);
                    }}
                    className={`flex min-h-10 items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors duration-150 ${
                      active
                        ? "bg-[#e7f4fa] font-semibold text-cerulean-deep"
                        : "font-medium text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
                    }`}
                  >
                    <Icon
                      className="h-[18px] w-[18px] shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="space-y-1 border-t border-whisper-border p-3">
        <Link
          href="/events"
          className="flex min-h-10 items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium text-slate-body transition-colors hover:bg-warm-alabaster hover:text-charcoal-ink"
        >
          <Compass
            className="h-[18px] w-[18px] shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>Jelajahi jadwal event</span>
        </Link>

        {showAdminShortcut ? (
          <>
            <Link
              href="/admin"
              className="flex min-h-10 items-center gap-3 rounded-sm px-3 py-2 text-sm font-semibold text-cerulean-deep transition-colors hover:bg-[#e7f4fa]"
            >
              <ShieldCheck
                className="h-[18px] w-[18px] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Buka Panel Admin</span>
            </Link>

            <form action={resetDemoStateAction}>
              <button
                type="submit"
                className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-sm px-3 py-2 text-left text-sm font-medium text-status-danger transition-colors hover:bg-status-danger-bg"
              >
                <RotateCcw
                  className="h-[18px] w-[18px] shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Reset akun simulasi</span>
              </button>
            </form>
          </>
        ) : null}

        <div className="mt-2 flex items-center justify-between gap-2 rounded-sm bg-warm-alabaster px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-charcoal-ink">
              {userName}
            </p>
            <p className="truncate text-xs text-slate-body">{userEmail}</p>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              title="Keluar"
              aria-label="Keluar dari akun"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-slate-body transition-colors hover:bg-pure-white hover:text-status-danger"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7f6f2]">
      {/* Fixed Left Sidebar (Desktop) */}
      <aside className="hidden w-[252px] shrink-0 border-r border-[#e8e5dd] bg-pure-white lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi dashboard peserta"
        >
          <div
            className="fixed inset-0 bg-charcoal-ink/30"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[272px] max-w-[82vw] border-r border-[#e8e5dd] bg-pure-white shadow-[var(--shadow-modal)]">
            {sidebarContent}
          </div>
        </div>
      ) : null}

      {/* Main Operate Workspace */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[252px]">
        {/* Compact Mobile Top Bar only (no landing navbar on desktop!) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e8e5dd] bg-pure-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[#e6e3db] bg-pure-white text-charcoal-ink"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            <span className="sr-only">Buka menu dashboard</span>
          </button>

          <Link href="/dashboard" className="inline-flex items-center">
            <Image
              src="/images/logo.png"
              alt="RuangAI by CODEPOLITAN"
              width={148}
              height={40}
              className="h-9 w-auto"
            />
          </Link>

          <span className="w-10" aria-hidden="true" />
        </header>

        <main
          key={pathname}
          id="main-content"
          tabIndex={-1}
          className="animate-page-enter mx-auto w-full max-w-[1380px] flex-1 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-6 sm:px-6 sm:pt-8 lg:px-10 lg:pb-24 lg:py-10"
        >
          {children}
        </main>
      </div>

      {/* Floating CS WhatsApp Help Button (Kak Vira) */}
      <a
        href={buildWhatsAppCsUrl(
          `Halo ${WHATSAPP_CS_NAME}, saya ${userName} butuh bantuan terkait event/dashboard RuangAI.`,
        )}
        target="_blank"
        rel="noopener noreferrer"
        title={`Hubungi ${WHATSAPP_CS_NAME} via WhatsApp`}
        aria-label={`Butuh bantuan? Hubungi ${WHATSAPP_CS_NAME} via WhatsApp`}
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-pure-white shadow-[0_10px_28px_rgba(31,122,76,0.34)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1ea952] sm:bottom-5 sm:right-5 sm:h-13 sm:w-13"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-7 w-7"
          aria-hidden="true"
        >
          <path d="M12.04 2a9.9 9.9 0 0 0-8.44 15.1L2 22l5.05-1.56A9.9 9.9 0 1 0 12.04 2Zm5.78 14.07c-.24.68-1.42 1.3-1.96 1.38-.5.07-1.13.1-1.83-.12-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.2-4.97-4.4-.15-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.83 2.02.9 2.17.07.14.12.31.02.5-.1.19-.14.31-.29.48-.15.17-.3.38-.43.51-.15.15-.3.3-.13.6.17.29.75 1.24 1.61 2 1.11.99 2.04 1.3 2.34 1.45.29.14.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.08.12.08.7-.16 1.38Z" />
        </svg>
      </a>
    </div>
  );
}
