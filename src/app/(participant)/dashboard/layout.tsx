import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getParticipantProfile } from "@/lib/participant";

export default async function ParticipantDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await getParticipantProfile();

  return (
    <DashboardShell
      userName={profile.certificate_name || profile.full_name}
      userEmail={profile.email || "Akun Google"}
    >
      {children}
    </DashboardShell>
  );
}
