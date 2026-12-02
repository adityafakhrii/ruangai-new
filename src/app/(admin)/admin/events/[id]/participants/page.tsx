import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdminEventParticipants } from "@/lib/admin";
import { AdminEventParticipantsClient } from "@/components/admin/AdminEventParticipantsClient";

export const metadata: Metadata = {
  title: "Peserta Event | Panel Admin",
  description: "Daftar peserta terdaftar pada event RuangAI.",
};

export default async function AdminEventParticipantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getAdminEventParticipants(id);

  if (!data) {
    notFound();
  }

  return (
    <AdminEventParticipantsClient
      event={data.event}
      participants={data.participants}
    />
  );
}
