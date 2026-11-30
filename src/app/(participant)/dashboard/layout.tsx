import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

async function getCurrentParticipantInfo() {
  if (!isSupabaseConfigured()) {
    return {
      userName: "Peserta Demo",
      userEmail: "peserta@ruangai.id",
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { userName: "Peserta RuangAI", userEmail: "Belum masuk" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", user.id)
      .maybeSingle();

    return {
      userName: profile?.full_name ?? user.user_metadata?.full_name ?? "Peserta RuangAI",
      userEmail: profile?.email ?? user.email ?? "",
    };
  } catch {
    return { userName: "Peserta RuangAI", userEmail: "" };
  }
}

export default async function ParticipantDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userName, userEmail } = await getCurrentParticipantInfo();

  return (
    <DashboardShell userName={userName} userEmail={userEmail}>
      {children}
    </DashboardShell>
  );
}
