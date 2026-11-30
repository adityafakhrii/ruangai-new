import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarRange,
  CreditCard,
  Plus,
  Users,
} from "lucide-react";
import { getAdminAnalyticsSummary } from "@/lib/admin";
import { RevenueBarChart } from "@/components/admin/RevenueBarChart";
import { formatCurrencyIdr, formatEventDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Ringkasan | Panel Admin",
  description:
    "Pantau pendapatan, jumlah pendaftar, event online dan offline aktif, serta laporan RuangAI.",
};

export default async function AdminDashboardPage() {
  const summary = await getAdminAnalyticsSummary();
  const { kpis, dailyTrend, revenueByEvent, orders } = summary;
  const topEvents = [...revenueByEvent]
    .sort((a, b) => b.net - a.net)
    .slice(0, 5);
  const maxEventNet = Math.max(...topEvents.map((e) => e.net), 1);
  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Ringkasan admin
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Ikhtisar operasional event online dan tatap muka, pendaftaran, serta pendapatan RuangAI.
          </p>
        </div>

        <Link
          href="/admin/events/new"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-sm bg-vibrant-tangerine px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
        >
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Buat event baru</span>
        </Link>
      </div>

      {/* 4 Crisp KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Pendapatan bersih",
            value: formatCurrencyIdr(kpis.netRevenue),
            meta: `${kpis.paidCount} transaksi lunas`,
            icon: CreditCard,
          },
          {
            label: "Pendaftar terkonfirmasi",
            value: String(kpis.totalRegistrants),
            meta: `${kpis.pendingCount} menunggu bayar`,
            icon: Users,
          },
          {
            label: "Event aktif",
            value: String(kpis.activeEventsCount),
            meta: `${kpis.onlineEventsCount} online · ${kpis.offlineEventsCount} offline`,
            icon: CalendarRange,
          },
          {
            label: "Konversi checkout",
            value: `${kpis.conversionRate}%`,
            meta: `${kpis.paidCount} dari ${kpis.totalOrders} order`,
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
              <p className="mt-1 tabular-nums text-xs text-slate-body">
                {kpi.meta}
              </p>
            </div>
          );
        })}
      </div>

      {/* Asymmetric Data Rhythm: Wide Primary Chart + Narrow Ranked Event List */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <RevenueBarChart data={dailyTrend} />
        </div>

        <div className="min-w-0 overflow-hidden rounded-lg border border-[#e6e3db] bg-pure-white p-5 sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-charcoal-ink">
              Event dengan revenue tertinggi
            </h2>
            <Link
              href="/admin/finance"
              className="shrink-0 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
            >
              Lihat keuangan
            </Link>
          </div>

          <ul className="mt-5 space-y-4">
            {topEvents.map((ev) => {
              const barPct =
                ev.net > 0 ? Math.max(6, Math.round((ev.net / maxEventNet) * 100)) : 0;
              return (
                <li key={ev.eventId} className="min-w-0">
                  <div className="flex min-w-0 items-baseline justify-between gap-3 text-sm">
                    <Link
                      href={`/admin/events/${ev.eventId}`}
                      className="min-w-0 flex-1 truncate font-medium text-charcoal-ink hover:text-cerulean-deep"
                    >
                      {ev.title}
                    </Link>
                    <span className="shrink-0 whitespace-nowrap tabular-nums font-semibold text-charcoal-ink">
                      {formatCurrencyIdr(ev.net)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-whisper-border">
                      <div
                        style={{ width: `${barPct}%` }}
                        className={`h-full rounded-full ${
                          ev.format === "online"
                            ? "bg-cerulean-deep"
                            : "bg-vibrant-tangerine"
                        }`}
                      />
                    </div>
                    <span className="shrink-0 tabular-nums text-xs text-slate-body">
                      {ev.ticketsSold} tiket
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <section className="min-w-0 overflow-hidden rounded-lg border border-[#e6e3db] bg-pure-white">
        <div className="flex items-center justify-between gap-3 border-b border-whisper-border px-5 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-charcoal-ink">
            Transaksi terbaru
          </h2>
          <Link
            href="/admin/finance"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-cerulean-deep hover:text-charcoal-ink"
          >
            <span>Semua transaksi</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
                <th scope="col" className="whitespace-nowrap px-5 py-3 sm:px-6">
                  Invoice
                </th>
                <th scope="col" className="px-5 py-3 sm:px-6">
                  Peserta
                </th>
                <th scope="col" className="px-5 py-3 sm:px-6">
                  Event
                </th>
                <th scope="col" className="whitespace-nowrap px-5 py-3 sm:px-6">
                  Tanggal
                </th>
                <th scope="col" className="whitespace-nowrap px-5 py-3 text-right sm:px-6">
                  Total
                </th>
                <th scope="col" className="px-5 py-3 sm:px-6">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-whisper-border">
              {recentOrders.map((row) => (
                <tr key={row.order.id} className="hover:bg-[#fcfbf9]">
                  <td className="whitespace-nowrap px-5 py-3.5 tabular-nums font-medium text-charcoal-ink sm:px-6">
                    {row.order.invoice_number}
                  </td>
                  <td className="px-5 py-3.5 sm:px-6">
                    <span className="block whitespace-nowrap font-medium text-charcoal-ink">
                      {row.participantName}
                    </span>
                    <span className="text-xs text-slate-body">
                      {row.participantEmail}
                    </span>
                  </td>
                  <td className="max-w-[240px] truncate px-5 py-3.5 text-slate-body sm:px-6">
                    {row.eventTitle}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-body sm:px-6">
                    {formatEventDate(row.order.created_at)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right tabular-nums font-semibold text-charcoal-ink sm:px-6">
                    {formatCurrencyIdr(row.order.total_amount)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 sm:px-6">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        row.order.status === "paid"
                          ? "bg-status-success-bg text-status-success"
                          : row.order.status === "pending"
                            ? "bg-status-warning-bg text-status-warning"
                            : "bg-status-danger-bg text-status-danger"
                      }`}
                    >
                      {row.order.status === "paid"
                        ? "Lunas"
                        : row.order.status === "pending"
                          ? "Pending"
                          : row.order.status === "expired"
                            ? "Kedaluwarsa"
                            : "Gagal"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
