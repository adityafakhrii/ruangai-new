import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const DEMO_SESSION_COOKIE = "ruangai_mvp_session";

export async function getAuthStatus(): Promise<{
  isSignedIn: boolean;
  isSimulated: boolean;
  email: string | null;
}> {
  if (!isSupabaseConfigured()) {
    const store = await cookies();
    const raw = store.get(DEMO_SESSION_COOKIE)?.value;
    if (!raw) {
      return { isSignedIn: false, isSimulated: true, email: null };
    }
    try {
      const parsed = JSON.parse(raw) as { signedIn?: boolean; email?: string };
      return {
        isSignedIn: Boolean(parsed.signedIn),
        isSimulated: true,
        email: parsed.email ?? "peserta@ruangai.id",
      };
    } catch {
      return { isSignedIn: false, isSimulated: true, email: null };
    }
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return {
      isSignedIn: Boolean(user),
      isSimulated: false,
      email: user?.email ?? null,
    };
  } catch {
    return { isSignedIn: false, isSimulated: false, email: null };
  }
}
