import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdminEventDetail } from "@/lib/admin";
import { EventEditorForm } from "@/components/admin/EventEditorForm";

export const metadata: Metadata = {
  title: "Kelola Detail Event | Panel Admin",
};

interface EditAdminEventPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAdminEventPage({
  params,
}: EditAdminEventPageProps) {
  const { id } = await params;
  const detail = await getAdminEventDetail(id);

  if (!detail) {
    notFound();
  }

  return (
    <EventEditorForm
      mode="edit"
      initialEvent={detail.event}
      initialMaterials={detail.materials}
      initialRecordings={detail.recordings}
      confirmedCount={detail.confirmedCount}
    />
  );
}
