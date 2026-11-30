import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, CalendarRange, CreditCard, Users } from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";

export const metadata: Metadata = {
  title: "Panel Admin",
  description:
    "Kelola event online dan offline RuangAI, pantau jumlah pendaftar, revenue, dan laporan keuangan.",
};

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto max-w-[1160px] px-6 py-10 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-charcoal-ink sm:text-3xl">
              Panel Admin RuangAI
            </h1>
            <p className="mt-1.5 text-sm text-slate-body">
              Kelola event online dan offline, materi PDF, tautan rekaman video, jumlah pendaftar, pendapatan, dan laporan.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center rounded-md border border-whisper-border bg-pure-white px-4 py-2 text-sm font-semibold text-charcoal-ink hover:bg-warm-alabaster"
          >
            Lihat Situs Publik
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Revenue (Simulasi)",
              value: "Rp 0",
              icon: CreditCard,
              tint: "bg-status-success-bg text-status-success",
            },
            {
              label: "Total Pendaftar Lunas",
              value: "0",
              icon: Users,
              tint: "bg-soft-mist text-cerulean-deep",
            },
            {
              label: "Event Aktif",
              value: "4",
              icon: CalendarRange,
              tint: "bg-soft-apricot text-tangerine-deep",
            },
            {
              label: "Konversi Checkout",
              value: "0%",
              icon: BarChart3,
              tint: "bg-soft-mist text-cerulean-deep",
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-md border border-whisper-border bg-pure-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-body">
                    {kpi.label}
                  </span>
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-sm ${kpi.tint}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-charcoal-ink">
                  {kpi.value}
                </p>
              </div>
            );
          })}
        </div>

        <section className="mt-8 rounded-md border border-whisper-border bg-pure-white p-8">
          <h2 className="text-lg font-bold text-charcoal-ink">
            Rute Terproteksi RBAC (Admin & Super Admin)
          </h2>
          <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-slate-body">
            Middleware Next.js dan RLS PostgreSQL pada Milestone 1 sudah siap melindungi seluruh rute di bawah /admin. Setelah Supabase terhubung di .env.local, hanya pengguna dengan role admin atau super_admin pada tabel public.profiles yang diizinkan masuk ke panel ini.
          </p>
        </section>
      </main>
    </div>
  );
}
