import type { Metadata } from "next";
import { getAdminRegistrants, getAllAdminEvents } from "@/lib/admin";
import { AdminRegistrantsClient } from "@/components/admin/AdminRegistrantsClient";

export const metadata: Metadata = {
  title: "Pendaftar | Panel Admin",
  description: "Kelola pendaftar event RuangAI dan ekspor CSV.",
};

export default async function AdminRegistrationsPage() {
  const [rows, events] = await Promise.all([
    getAdminRegistrants(),
    getAllAdminEvents(),
  ]);

  return (
    <AdminRegistrantsClient
      rows={rows}
      events={events.map((e) => ({ id: e.id, title: e.title }))}
    />
  );
}
