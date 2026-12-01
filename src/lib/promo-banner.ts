import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const PROMO_BANNER_COOKIE = "ruangai_mvp_promo_banner";

export interface PromoBannerConfig {
  enabled: boolean;
  text: string;
  link_label: string;
  link_url: string;
}

export const DEFAULT_PROMO_BANNER: PromoBannerConfig = {
  enabled: true,
  text: "Promo Spesial: Pakai kode RUANGAI20 untuk diskon 20% semua kelas berbayar",
  link_label: "Lihat jadwal event",
  link_url: "/events",
};

export async function getPromoBannerConfig(): Promise<PromoBannerConfig> {
  if (!isSupabaseConfigured()) {
    const store = await cookies();
    const raw = store.get(PROMO_BANNER_COOKIE)?.value;
    if (!raw) return DEFAULT_PROMO_BANNER;
    try {
      const parsed = JSON.parse(raw) as Partial<PromoBannerConfig>;
      return {
        enabled: parsed.enabled ?? true,
        text: parsed.text ?? DEFAULT_PROMO_BANNER.text,
        link_label: parsed.link_label ?? "",
        link_url: parsed.link_url ?? "",
      };
    } catch {
      return DEFAULT_PROMO_BANNER;
    }
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "promo_banner")
      .maybeSingle();

    if (error || !data?.value) {
      return DEFAULT_PROMO_BANNER;
    }

    const parsed = data.value as Partial<PromoBannerConfig>;
    return {
      enabled: parsed.enabled ?? true,
      text: parsed.text ?? DEFAULT_PROMO_BANNER.text,
      link_label: parsed.link_label ?? "",
      link_url: parsed.link_url ?? "",
    };
  } catch {
    return DEFAULT_PROMO_BANNER;
  }
}

export async function writeDemoPromoBanner(
  config: PromoBannerConfig,
): Promise<void> {
  const store = await cookies();
  store.set(PROMO_BANNER_COOKIE, JSON.stringify(config), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}
