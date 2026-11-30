import type { Metadata } from "next";
import { Download } from "lucide-react";
import { getAdminAnalyticsSummary } from "@/lib/admin";
import { RevenueBarChart } from "@/components/admin/RevenueBarChart";
import { PrintReportButton } from "@/components/admin/PrintReportButton";
import { formatCurrencyIdr, getCategoryLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Laporan & Analitik | Panel Admin",
  description:
    "Analitik performa event online vs offline, kategori program, dan rasio konversi RuangAI.",
};

export default async function AdminReportsPage() {
  const { kpis, dailyTrend, formatSplit, categorySplit } =
    await getAdminAnalyticsSummary();

  const totalFormatRevenue = Math.max(
    1,
    formatSplit.reduce((s, f) => s + f.revenue, 0),
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Laporan & analitik
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Evaluasi performa event online dibanding tatap muka, kontribusi kategori, dan rasio penyelesaian checkout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <PrintReportButton />
          <a
            href="/api/admin/export?type=finance"
            className="inline-flex min-h-10 items-center gap-2 rounded-sm bg-cerulean-deep px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </a>
        </div>
      </div>

      {/* Primary Chart */}
      <RevenueBarChart data={dailyTrend} />

      {/* Online vs Offline + Conversion Funnel */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-[#e6e3db] bg-pure-white p-6 lg:col-span-7">
          <h2 className="text-base font-semibold text-charcoal-ink">
            Perbandingan Online vs Tatap Muka
          </h2>
          <p className="mt-0.5 text-xs text-slate-body">
            Distribusi pendaftar dan pendapatan bersih menurut format pelaksanaan
          </p>

          <div className="mt-6 space-y-5">
            {formatSplit.map((item) => {
              const share = Math.round((item.revenue / totalFormatRevenue) * 100);
              const isOnline = item.format === "online";
              return (
                <div key={item.format}>
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="inline-flex items-center gap-2 font-semibold text-charcoal-ink">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${
                          isOnline ? "bg-cerulean-deep" : "bg-vibrant-tangerine"
                        }`}
                      />
                      {isOnline ? "Event online" : "Workshop tatap muka"}
                    </span>
                    <span className="tabular-nums font-semibold text-charcoal-ink">
                      {formatCurrencyIdr(item.revenue)} ({share}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-whisper-border">
                    <div
                      style={{ width: `${Math.max(4, share)}%` }}
                      className={`h-full rounded-full ${
                        isOnline ? "bg-cerulean-deep" : "bg-vibrant-tangerine"
                      }`}
                    />
                  </div>
                  <p className="mt-1.5 tabular-nums text-xs text-slate-body">
                    {item.eventsCount} event · {item.registrantsCount} pendaftar
                    lunas
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-lg border border-[#e6e3db] bg-pure-white p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-charcoal-ink">
            Funnel penyelesaian checkout
          </h2>
          <p className="mt-0.5 text-xs text-slate-body">
            Perbandingan seluruh pesanan dibuat hingga pelunasan
          </p>

          <dl className="mt-6 space-y-4 text-sm">
            <div className="flex items-center justify-between border-b border-whisper-border pb-3">
              <dt className="text-slate-body">Total order dibuat</dt>
              <dd className="tabular-nums font-bold text-charcoal-ink">
                {kpis.totalOrders}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-whisper-border pb-3">
              <dt className="text-status-success">Berhasil lunas</dt>
              <dd className="tabular-nums font-bold text-status-success">
                {kpis.paidCount} ({kpis.conversionRate}%)
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-whisper-border pb-3">
              <dt className="text-status-warning">Menunggu pembayaran</dt>
              <dd className="tabular-nums font-semibold text-status-warning">
                {kpis.pendingCount}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-status-danger">Gagal atau kedaluwarsa</dt>
              <dd className="tabular-nums font-semibold text-status-danger">
                {kpis.failedOrExpiredCount}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Category Breakdown Table */}
      <section className="rounded-lg border border-[#e6e3db] bg-pure-white">
        <div className="border-b border-whisper-border px-6 py-4">
          <h2 className="text-base font-semibold text-charcoal-ink">
            Performa per kategori program
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
                <th scope="col" className="px-6 py-3">
                  Kategori
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Jumlah event
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Pendaftar lunas
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Pendapatan bersih
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-whisper-border">
              {categorySplit.map((cat) => (
                <tr key={cat.category} className="hover:bg-[#fcfbf9]">
                  <td className="px-6 py-3.5 font-medium text-charcoal-ink">
                    {getCategoryLabel(cat.category)}
                  </td>
                  <td className="px-6 py-3.5 text-right tabular-nums text-slate-body">
                    {cat.eventsCount}
                  </td>
                  <td className="px-6 py-3.5 text-right tabular-nums text-charcoal-ink">
                    {cat.registrantsCount}
                  </td>
                  <td className="px-6 py-3.5 text-right tabular-nums font-semibold text-charcoal-ink">
                    {formatCurrencyIdr(cat.revenue)}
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
