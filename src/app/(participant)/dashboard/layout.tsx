import Image from "next/image";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { OnboardingWizard } from "@/components/dashboard/OnboardingWizard";
import { getParticipantProfile } from "@/lib/participant";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function ParticipantDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await getParticipantProfile();
  const showAdminShortcut = !isSupabaseConfigured();

  if (!profile.onboarding_completed) {
    return (
      <div className="min-h-screen bg-warm-alabaster">
        <header className="border-b border-whisper-border bg-pure-white">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
            <Image
              src="/images/logo.png"
              alt="RuangAI by CODEPOLITAN"
              width={168}
              height={44}
              priority
              className="h-9 w-auto"
            />
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#e3e0d8] px-4 text-xs font-semibold text-slate-body transition-colors hover:bg-warm-alabaster hover:text-charcoal-ink"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="px-4 py-8 sm:px-6">
          <OnboardingWizard initialProfile={profile} />
        </main>
      </div>
    );
  }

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
