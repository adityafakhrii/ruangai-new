import type { Metadata } from "next";
import { getAdminParticipantsDatabase } from "@/lib/admin";
import { AdminRegistrantsClient } from "@/components/admin/AdminRegistrantsClient";

export const metadata: Metadata = {
  title: "Database Peserta | Panel Admin",
  description:
    "Database peserta RuangAI dengan filter profesi, domisili, bulan, serta ekspor laporan PDF bulanan.",
};

export default async function AdminRegistrationsPage() {
  const participants = await getAdminParticipantsDatabase();

  return <AdminRegistrantsClient participants={participants} />;
}
