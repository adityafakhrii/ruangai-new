"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface GoogleAuthButtonProps {
  nextPath?: string;
  supabaseReady: boolean;
}

export function GoogleAuthButton({
  nextPath = "/dashboard",
  supabaseReady,
}: GoogleAuthButtonProps) {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    if (!supabaseReady) {
      setErrorMessage(
        "Koneksi Supabase belum dikonfigurasi. Lengkapi .env.local terlebih dahulu untuk mengaktifkan Google Login.",
      );
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
      }
    } catch {
      setErrorMessage("Gagal memulai sesi login Google. Coba beberapa saat lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-3">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="flex h-[52px] w-full items-center justify-center gap-3 rounded-full border-[1.5px] border-[#e5e7eb] bg-pure-white px-6 text-[15px] font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:bg-[#f8fcfe] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5 shrink-0"
        >
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.12A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.27A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.61H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4.01-3.12Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.78c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.12c.95-2.84 3.6-4.95 6.72-4.95Z"
          />
        </svg>
        <span>{loading ? "Mengarahkan ke Google..." : "Lanjutkan dengan Google"}</span>
      </button>

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-md bg-status-danger-bg px-4 py-2.5 text-center text-sm text-status-danger"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
