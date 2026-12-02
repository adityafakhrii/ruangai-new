import type { Metadata } from "next";
import {
  getAdminAnalyticsSummary,
  getAdminParticipantsDatabase,
  getCompletedEventsMissingAssets,
} from "@/lib/admin";
import { getAdminAiUpdatesWithStats } from "@/lib/ai-updates";
import { getPromoBannerConfig } from "@/lib/promo-banner";
import { getAdminVouchers } from "@/lib/vouchers";
import { AdminOverviewSwitcher } from "@/components/admin/AdminOverviewSwitcher";

export const metadata: Metadata = {
  title: "Ringkasan | Panel Admin",
};

export default async function AdminOverviewPage() {
  const [
    { events, registrants, kpis, categorySplit },
    missingAssetAlerts,
    participants,
    promoBanner,
    vouchers,
    aiUpdates,
  ] = await Promise.all([
    getAdminAnalyticsSummary(),
    getCompletedEventsMissingAssets(),
    getAdminParticipantsDatabase(),
    getPromoBannerConfig(),
    getAdminVouchers(),
    getAdminAiUpdatesWithStats(),
  ]);

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const aiUpdateStats = {
    totalSessions: aiUpdates.length,
    upcomingCount: aiUpdates.filter((u) => u.status === "published").length,
    totalRegistrants: aiUpdates.reduce((s, u) => s + u.registeredCount, 0),
  };

  return (
    <AdminOverviewSwitcher
      v1Props={{
        events,
        registrants,
        kpis,
        categorySplit,
        missingAssetAlerts,
      }}
      v2Props={{
        events,
        participants,
        kpis,
        missingAssetAlerts,
        promoBanner,
        vouchers,
        currentMonthKey,
        aiUpdateStats,
      }}
    />
  );
}
