import type { Metadata } from "next";
import { getAllMentors } from "@/lib/mentors";
import { EventEditorForm } from "@/components/admin/EventEditorForm";

export const metadata: Metadata = {
  title: "Buat Event Baru | Panel Admin",
};

export default async function NewAdminEventPage() {
  const mentors = await getAllMentors();
  return <EventEditorForm mode="create" mentors={mentors} />;
}
