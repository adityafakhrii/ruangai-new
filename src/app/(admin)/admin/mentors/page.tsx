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
    const matchedIds = new Set<string>();
    for (const id of ev.mentor_ids ?? []) {
      if (id) matchedIds.add(id);
    }
    if (ev.mentor_id) matchedIds.add(ev.mentor_id);
    if (matchedIds.size === 0 && ev.speaker_name) {
      const names = ev.speaker_name
        .split(",")
        .map((n) => n.trim().toLowerCase());
      for (const m of mentors) {
        if (names.includes(m.name.trim().toLowerCase())) {
          matchedIds.add(m.id);
        }
      }
    }
    for (const mid of matchedIds) {
      eventCountByMentor.set(mid, (eventCountByMentor.get(mid) ?? 0) + 1);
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
