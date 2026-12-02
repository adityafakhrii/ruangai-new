import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { clearDemoAdminStore } from "@/lib/admin";
import { clearDemoMentorsStore } from "@/lib/mentors";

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

export async function GET(request: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Endpoint reset hanya tersedia di mode simulasi lokal." },
      { status: 403 },
    );
  }

  await Promise.all([clearDemoAdminStore(), clearDemoMentorsStore()]);

  const redirectUrl = new URL("/", request.url);
  const response = NextResponse.redirect(redirectUrl);

  for (const cookieName of ALL_DEMO_COOKIES) {
    response.cookies.set(cookieName, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }

  return response;
}
