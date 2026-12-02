"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { readDemoProfile, writeDemoProfile } from "@/lib/demo-store";
import { clearDemoAdminStore } from "@/lib/admin";
import { clearDemoMentorsStore } from "@/lib/mentors";
import { clearDemoAiUpdatesStore } from "@/lib/ai-updates";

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
  "ruangai_mvp_ai_updates",
  "ruangai_mvp_ai_regs",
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

export async function completeEmailAuthAction(input: {
  mode: "login" | "register";
  name?: string;
  email: string;
  password: string;
  otpCode?: string;
  nextPath?: string;
  noRedirect?: boolean;
}): Promise<{ ok?: true; error?: string }> {
  const email = input.email.trim().toLowerCase();
  const name = input.name?.trim() ?? "";
  const password = input.password ?? "";
  const safeNext = sanitizeNextPath(input.nextPath);

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Masukkan alamat email yang valid." };
  }
  if (password.length < 6) {
    return { error: "Password minimal 6 karakter." };
  }
  if (input.mode === "register") {
    if (name.length < 2) {
      return { error: "Nama lengkap minimal 2 karakter." };
    }
    const cleanOtp = (input.otpCode ?? "").replace(/\D/g, "");
    if (cleanOtp.length !== 6) {
      return { error: "Masukkan 6 digit kode OTP terlebih dahulu." };
    }
  }

  if (!isSupabaseConfigured()) {
    const existing = await readDemoProfile();
    const derivedName =
      name ||
      (existing.email.toLowerCase() === email ? existing.full_name : "") ||
      email
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

    if (input.mode === "register") {
      await writeDemoProfile({
        ...existing,
        full_name: derivedName,
        certificate_name: derivedName,
        certificate_name_locked: false,
        email,
        onboarding_completed: false,
      });
    } else {
      await writeDemoProfile({
        ...existing,
        email,
        full_name: existing.full_name || derivedName,
        certificate_name: existing.certificate_name || derivedName,
      });
    }

    const store = await cookies();
    store.set(
      DEMO_SESSION_COOKIE,
      JSON.stringify({
        signedIn: true,
        provider: "email_simulated",
        email,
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

    if (input.noRedirect) {
      return { ok: true };
    }
    redirect(safeNext);
  }

  const supabase = await createClient();
  if (input.mode === "login") {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return { error: "Email atau password belum sesuai. Silakan coba lagi." };
    }
  } else {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
      },
    });
    if (error) {
      return { error: error.message };
    }
  }

  revalidatePath("/", "layout");
  revalidatePath("/dashboard", "layout");

  if (input.noRedirect) {
    return { ok: true };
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

  await Promise.all([
    clearDemoAdminStore(),
    clearDemoMentorsStore(),
    clearDemoAiUpdatesStore(),
  ]);

  const store = await cookies();
  for (const cookieName of ALL_DEMO_COOKIES) {
    store.delete(cookieName);
  }

  revalidatePath("/", "layout");
  revalidatePath("/dashboard", "layout");
  revalidatePath("/admin", "layout");
  redirect("/");
}
