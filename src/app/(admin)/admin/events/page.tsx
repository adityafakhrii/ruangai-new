import type { Metadata } from "next";
import { getAdminAnalyticsSummary } from "@/lib/admin";
import { AdminEventsClient } from "@/components/admin/AdminEventsClient";

export const metadata: Metadata = {
  title: "Kelola Event | Panel Admin",
  description: "Manajemen seluruh event online dan offline RuangAI.",
};

export default async function AdminEventsPage() {
  const { events, revenueByEvent } = await getAdminAnalyticsSummary();
  const statsById = new Map(revenueByEvent.map((r) => [r.eventId, r]));

  const items = events.map((event) => {
    const stat = statsById.get(event.id);
    const totalQuota = (event.tiers ?? []).reduce((s, t) => s + t.quota, 0);
    return {
      event,
      ticketsSold: stat?.ticketsSold ?? 0,
      totalQuota,
      netRevenue: stat?.net ?? 0,
    };
  });

  return <AdminEventsClient items={items} />;
}
