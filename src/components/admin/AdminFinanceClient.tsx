"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import { formatCurrencyIdr, formatEventDate } from "@/lib/format";
import type { AdminOrderRow } from "@/lib/admin";
import type { OrderStatus } from "@/types/database";

const STATUS_OPTIONS: Array<SelectOption<"all" | OrderStatus>> = [
  { value: "all", label: "Semua status" },
  { value: "paid", label: "Lunas" },
  { value: "pending", label: "Pending" },
  { value: "expired", label: "Kedaluwarsa" },
  { value: "failed", label: "Gagal" },
];

export function AdminFinanceClient({
  orders,
  kpis,
  revenueByEvent,
}: {
  orders: AdminOrderRow[];
  kpis: {
    grossRevenue: number;
    totalDiscount: number;
    netRevenue: number;
    pendingValue: number;
  };
  revenueByEvent: Array<{
    eventId: string;
    title: string;
    format: "online" | "offline";
    ticketsSold: number;
    gross: number;
    discount: number;
    net: number;
  }>;
}) {
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((row) => row.order.status === statusFilter);
  }, [orders, statusFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
            Keuangan & revenue
          </h1>
          <p className="mt-1 text-sm text-slate-body">
            Rekap pendapatan kotor, diskon voucher, pendapatan bersih per event, dan buku besar transaksi.
          </p>
        </div>

        <a
          href="/api/admin/export?type=finance"
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-sm bg-cerulean-deep px-4 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Ekspor keuangan CSV</span>
        </a>
      </div>

      {/* 4 Financial KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Pendapatan kotor", value: formatCurrencyIdr(kpis.grossRevenue) },
          {
            label: "Total diskon voucher",
            value:
              kpis.totalDiscount > 0
                ? `-${formatCurrencyIdr(kpis.totalDiscount)}`
                : "Rp 0",
          },
          { label: "Pendapatan bersih", value: formatCurrencyIdr(kpis.netRevenue) },
          {
            label: "Nilai menunggu bayar",
            value: formatCurrencyIdr(kpis.pendingValue),
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-md border border-[#e6e3db] bg-pure-white p-5"
          >
            <span className="text-xs font-medium text-slate-body">
              {card.label}
            </span>
            <p className="mt-2.5 text-2xl font-bold tabular-nums text-charcoal-ink">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Revenue Breakdown per Event */}
      <section className="rounded-lg border border-[#e6e3db] bg-pure-white">
        <div className="border-b border-whisper-border px-6 py-4">
          <h2 className="text-base font-semibold text-charcoal-ink">
            Rincian pendapatan per event
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
                <th scope="col" className="px-6 py-3">
                  Event
                </th>
                <th scope="col" className="px-6 py-3">
                  Format
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Tiket terjual
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Kotor
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Diskon
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Bersih
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-whisper-border">
              {revenueByEvent.map((ev) => (
                <tr key={ev.eventId} className="hover:bg-[#fcfbf9]">
                  <td className="px-6 py-3.5 font-medium text-charcoal-ink">
                    {ev.title}
                  </td>
                  <td className="px-6 py-3.5 text-xs font-medium text-slate-body">
                    {ev.format === "online" ? "Online" : "Offline"}
                  </td>
                  <td className="px-6 py-3.5 text-right tabular-nums text-charcoal-ink">
                    {ev.ticketsSold}
                  </td>
                  <td className="px-6 py-3.5 text-right tabular-nums text-slate-body">
                    {formatCurrencyIdr(ev.gross)}
                  </td>
                  <td className="px-6 py-3.5 text-right tabular-nums text-slate-body">
                    {ev.discount > 0 ? `-${formatCurrencyIdr(ev.discount)}` : "Rp 0"}
                  </td>
                  <td className="px-6 py-3.5 text-right tabular-nums font-semibold text-charcoal-ink">
                    {formatCurrencyIdr(ev.net)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Transaction Ledger */}
      <section className="rounded-lg border border-[#e6e3db] bg-pure-white">
        <div className="flex flex-col justify-between gap-3 border-b border-whisper-border px-6 py-4 sm:flex-row sm:items-center">
          <h2 className="text-base font-semibold text-charcoal-ink">
            Buku besar transaksi ({filteredOrders.length})
          </h2>
          <div className="w-48">
            <CustomSelect
              id="finance-status-filter"
              value={statusFilter}
              options={STATUS_OPTIONS}
              onChange={setStatusFilter}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
                <th scope="col" className="px-6 py-3">
                  Invoice
                </th>
                <th scope="col" className="px-6 py-3">
                  Peserta
                </th>
                <th scope="col" className="px-6 py-3">
                  Event & paket
                </th>
                <th scope="col" className="px-6 py-3">
                  Metode
                </th>
                <th scope="col" className="px-6 py-3">
                  Tanggal
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Total bersih
                </th>
                <th scope="col" className="px-6 py-3">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-whisper-border">
              {filteredOrders.map((row) => (
                <tr key={row.order.id} className="hover:bg-[#fcfbf9]">
                  <td className="px-6 py-3.5 tabular-nums font-medium text-charcoal-ink">
                    {row.order.invoice_number}
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="block font-medium text-charcoal-ink">
                      {row.participantName}
                    </span>
                    <span className="text-xs text-slate-body">
                      {row.participantEmail}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="block max-w-[220px] truncate font-medium text-charcoal-ink">
                      {row.eventTitle}
                    </span>
                    <span className="text-xs text-slate-body">
                      {row.tierName}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-xs uppercase text-slate-body">
                    {row.order.payment_method ?? "-"}
                  </td>
                  <td className="px-6 py-3.5 text-slate-body">
                    {formatEventDate(row.order.created_at)}
                  </td>
                  <td className="px-6 py-3.5 text-right tabular-nums font-semibold text-charcoal-ink">
                    {formatCurrencyIdr(row.order.total_amount)}
                  </td>
                  <td className="px-6 py-3.5">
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
