import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Masuk | RuangAI by CODEPOLITAN",
  description:
    "Masuk atau buat akun RuangAI secara otomatis menggunakan akun Google untuk mendaftar event dan mengakses materi belajar.",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/dashboard";
  const supabaseReady = isSupabaseConfigured();

  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-warm-alabaster px-6 py-12"
    >
      <div className="w-full max-w-md rounded-xl border border-whisper-border bg-pure-white p-8 shadow-[var(--shadow-card)] sm:p-10">
        <div className="mb-8 flex justify-center">
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/images/logo.png"
              alt="RuangAI by CODEPOLITAN"
              width={180}
              height={48}
              priority
              className="h-11 w-auto"
            />
          </Link>
        </div>

        <div className="mb-8 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-charcoal-ink">
            Masuk ke RuangAI
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-slate-body">
            Satu langkah cepat untuk mendaftar event online dan offline, mengunduh materi PDF, menonton rekaman, dan mengambil sertifikat.
          </p>
        </div>

        {params.error ? (
          <p
            role="alert"
            className="mb-5 rounded-md bg-status-danger-bg px-4 py-3 text-center text-sm text-status-danger"
          >
            Sesi login Google belum selesai. Silakan coba klik tombol di bawah kembali.
          </p>
        ) : null}

        <GoogleAuthButton nextPath={nextPath} supabaseReady={supabaseReady} />

        <p className="mt-4 text-center text-xs leading-relaxed text-slate-body">
          Otomatis masuk atau membuat akun peserta baru dengan akun Google kamu. Tanpa perlu mengingat kata sandi baru.
        </p>

        <div className="mt-8 border-t border-whisper-border pt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-cerulean-deep transition-colors hover:text-charcoal-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
