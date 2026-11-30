import type { Metadata } from "next";
import { BarChart3, CalendarRange, CreditCard, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Ringkasan | Panel Admin",
  description:
    "Kelola event online dan offline RuangAI, pantau jumlah pendaftar, revenue, dan laporan keuangan.",
};

export default function AdminDashboardPage() {
  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
          Ringkasan admin
        </h1>
        <p className="mt-1.5 text-sm text-slate-body">
          Kelola event online dan offline, materi PDF, tautan rekaman video, jumlah pendaftar, pendapatan, dan laporan.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total revenue simulasi",
            value: "Rp 0",
            icon: CreditCard,
          },
          {
            label: "Total pendaftar lunas",
            value: "0",
            icon: Users,
          },
          {
            label: "Event aktif",
            value: "6",
            icon: CalendarRange,
          },
          {
            label: "Konversi checkout",
            value: "0%",
            icon: BarChart3,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-md border border-[#e6e3db] bg-pure-white p-5"
            >
              <div className="flex items-center justify-between text-slate-body">
                <span className="text-xs font-medium">{kpi.label}</span>
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <p className="mt-2.5 text-2xl font-bold tabular-nums text-charcoal-ink">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="mt-8 rounded-lg border border-[#e6e3db] bg-pure-white p-6">
        <h2 className="text-base font-semibold text-charcoal-ink">
          Rute terproteksi RBAC
        </h2>
        <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-slate-body">
          Panel admin terpisah penuh dari halaman publik dengan navigasi sidebar kiri. Fitur manajemen event, pendaftar, keuangan, dan laporan analitik akan diaktifkan lengkap pada Milestone 5.
        </p>
      </section>
    </div>
  );
}
