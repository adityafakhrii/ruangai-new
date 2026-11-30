import type { Metadata } from "next";
import { getAdminAnalyticsSummary } from "@/lib/admin";
import { AdminFinanceClient } from "@/components/admin/AdminFinanceClient";

export const metadata: Metadata = {
  title: "Keuangan & Revenue | Panel Admin",
  description: "Laporan pendapatan kotor, diskon, bersih, dan transaksi RuangAI.",
};

export default async function AdminFinancePage() {
  const summary = await getAdminAnalyticsSummary();

  return (
    <AdminFinanceClient
      orders={summary.orders}
      kpis={{
        grossRevenue: summary.kpis.grossRevenue,
        totalDiscount: summary.kpis.totalDiscount,
        netRevenue: summary.kpis.netRevenue,
        pendingValue: summary.kpis.pendingValue,
      }}
      revenueByEvent={summary.revenueByEvent}
    />
  );
}
