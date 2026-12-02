import type { Metadata } from "next";
import { getAdminAiUpdatesWithStats } from "@/lib/ai-updates";
import { AdminAiUpdatesClient } from "@/components/admin/AdminAiUpdatesClient";

export const metadata: Metadata = {
  title: "Kelola AI Update | Panel Admin",
};

export default async function AdminAiUpdatesPage() {
  const items = await getAdminAiUpdatesWithStats();
  return <AdminAiUpdatesClient items={items} />;
}
