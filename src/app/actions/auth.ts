"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { readDemoProfile, writeDemoProfile } from "@/lib/demo-store";
import { clearDemoAdminStore } from "@/lib/admin";
import { clearDemoMentorsStore } from "@/lib/mentors";

const DEMO_SESSION_COOKIE = "ruangai_mvp_session";

const ALL_DEMO_COOKIES = [
  "ruangai_mvp_session",
  "ruangai_mvp_orders",
  "ruangai_mvp_regs",
  "ruangai_mvp_profile",
  "ruangai_mvp_certs",
  "ruangai_mvp_feedback",
  "ruangai_mvp_admin_events",
  "ruangai_mvp_admin_assets",
  "ruangai_mvp_admin_checkins",
  "ruangai_mvp_promo_banner",
  "ruangai_mvp_vouchers",
  "ruangai_mvp_mentors",
] as const;

function sanitizeNextPath(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/dashboard";
  }
  return next;
}

export async function simulateGoogleSignInAction(
  nextPath?: string,
  options?: { noRedirect?: boolean },
) {
  const safeNext = sanitizeNextPath(nextPath);

  if (isSupabaseConfigured()) {
    return { error: "Gunakan tombol Google OAuth Supabase." };
  }

  const profile = await readDemoProfile();
  await writeDemoProfile(profile);

  const store = await cookies();
  store.set(
    DEMO_SESSION_COOKIE,
    JSON.stringify({
      signedIn: true,
      provider: "google_simulated",
      email: profile.email,
      signedInAt: new Date().toISOString(),
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    },
  );

  revalidatePath("/", "layout");
  revalidatePath("/dashboard", "layout");

  if (options?.noRedirect) {
    return { ok: true as const };
  }

  redirect(safeNext);
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  const store = await cookies();
  store.delete(DEMO_SESSION_COOKIE);

  revalidatePath("/", "layout");
  revalidatePath("/dashboard", "layout");
  redirect("/");
}

export async function resetDemoStateAction() {
  if (isSupabaseConfigured()) {
    return;
  }

  await Promise.all([clearDemoAdminStore(), clearDemoMentorsStore()]);

  const store = await cookies();
  for (const cookieName of ALL_DEMO_COOKIES) {
    store.delete(cookieName);
  }

  revalidatePath("/", "layout");
  revalidatePath("/dashboard", "layout");
  revalidatePath("/admin", "layout");
  redirect("/");
}
