import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getParticipantProfile } from "@/lib/participant";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function ParticipantDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await getParticipantProfile();
  const showAdminShortcut = !isSupabaseConfigured();

  return (
    <DashboardShell
      userName={profile.certificate_name || profile.full_name}
      userEmail={profile.email || "Akun Google"}
      showAdminShortcut={showAdminShortcut}
    >
      {children}
    </DashboardShell>
  );
}
