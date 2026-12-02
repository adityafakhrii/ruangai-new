import type { Metadata } from "next";
import { getAllAdminEvents } from "@/lib/admin";
import { getAllMentors } from "@/lib/mentors";
import { AdminMentorsClient } from "@/components/admin/AdminMentorsClient";

export const metadata: Metadata = {
  title: "Data Mentor | Panel Admin",
  description:
    "Kelola profil, keahlian, pengalaman, dan tautan sosial para mentor RuangAI.",
};

export default async function AdminMentorsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; returnTo?: string }>;
}) {
  const [mentors, events, query] = await Promise.all([
    getAllMentors(),
    getAllAdminEvents(),
    searchParams,
  ]);

  const eventCountByMentor = new Map<string, number>();
  for (const ev of events) {
    const match = mentors.find(
      (m) =>
        (ev.mentor_id && m.id === ev.mentor_id) ||
        (ev.speaker_name &&
          m.name.trim().toLowerCase() === ev.speaker_name.trim().toLowerCase()),
    );
    if (match) {
      eventCountByMentor.set(
        match.id,
        (eventCountByMentor.get(match.id) ?? 0) + 1,
      );
    }
  }

  return (
    <AdminMentorsClient
      initialMentors={mentors}
      eventCounts={Object.fromEntries(eventCountByMentor.entries())}
      openCreateOnLoad={query.new === "1"}
      returnTo={query.returnTo}
    />
  );
}
