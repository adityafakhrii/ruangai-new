import type { Metadata } from "next";
import {
  getAdminAnalyticsSummary,
  getAdminParticipantsDatabase,
  getCompletedEventsMissingAssets,
} from "@/lib/admin";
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
  ] = await Promise.all([
    getAdminAnalyticsSummary(),
    getCompletedEventsMissingAssets(),
    getAdminParticipantsDatabase(),
    getPromoBannerConfig(),
    getAdminVouchers(),
  ]);

  const currentMonthKey = new Date().toISOString().slice(0, 7);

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
      }}
    />
  );
}
