import type { Metadata } from "next";
import { EventEditorForm } from "@/components/admin/EventEditorForm";

export const metadata: Metadata = {
  title: "Buat Event Baru | Panel Admin",
};

export default function NewAdminEventPage() {
  return <EventEditorForm mode="create" />;
}
