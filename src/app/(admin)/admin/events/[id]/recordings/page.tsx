import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdminEventDetail } from "@/lib/admin";
import { AdminEventRecordingsClient } from "@/components/admin/AdminEventRecordingsClient";

export const metadata: Metadata = {
  title: "Kelola Rekaman Video | Panel Admin",
};

interface AdminEventRecordingsPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEventRecordingsPage({
  params,
}: AdminEventRecordingsPageProps) {
  const { id } = await params;
  const detail = await getAdminEventDetail(id);

  if (!detail) {
    notFound();
  }

  return (
    <AdminEventRecordingsClient
      event={detail.event}
      initialRecordings={detail.recordings}
      confirmedCount={detail.confirmedCount}
    />
  );
}
