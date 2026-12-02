import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthFlowPanel } from "@/components/auth/AuthFlowPanel";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Masuk & Daftar",
  description:
    "Masuk atau daftar akun RuangAI menggunakan email dan password maupun akun Google untuk mendaftar event dan mengakses materi belajar.",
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
      <div className="w-full max-w-md rounded-2xl border border-whisper-border bg-pure-white p-7 shadow-[var(--shadow-card)] sm:p-9">
        <div className="mb-6 flex justify-center">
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

        <div className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-charcoal-ink">
            Masuk ke RuangAI
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-body">
            Daftar event online maupun tatap muka, unduh materi PDF, tonton rekaman, dan ambil sertifikat dari satu akun.
          </p>
        </div>

        {params.error ? (
          <p
            role="alert"
            className="mt-4 rounded-md bg-status-danger-bg px-4 py-3 text-center text-sm text-status-danger"
          >
            Sesi login belum selesai. Silakan coba masuk kembali di bawah.
          </p>
        ) : null}

        <AuthFlowPanel nextPath={nextPath} supabaseReady={supabaseReady} />

        <div className="mt-7 border-t border-whisper-border pt-5 text-center">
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
