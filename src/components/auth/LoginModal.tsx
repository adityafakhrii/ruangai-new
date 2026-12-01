"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { ShieldCheck, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { simulateGoogleSignInAction } from "@/app/actions/auth";

export function GoogleGIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} shrink-0`}>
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
  );
}

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  nextPath?: string;
  supabaseReady?: boolean;
  title?: string;
  subtitle?: string;
  onSuccess?: () => void;
}

export function LoginModal({
  open,
  onClose,
  nextPath = "/dashboard",
  supabaseReady = false,
  title = "Masuk ke RuangAI",
  subtitle = "Masuk gratis pakai Akun Google untuk daftar event online & offline, unduh materi PDF, dan ambil sertifikat.",
  onSuccess,
}: LoginModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSimPending, startSimTransition] = useTransition();

  const loading = oauthLoading || isSimPending;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  async function handleContinueWithGoogle() {
    setErrorMessage(null);

    if (!supabaseReady) {
      startSimTransition(async () => {
        const res = await simulateGoogleSignInAction(
          nextPath,
          onSuccess ? { noRedirect: true } : undefined,
        );
        if (res && "error" in res && res.error) {
          setErrorMessage(res.error);
          return;
        }
        if (onSuccess) {
          onClose();
          onSuccess();
        }
      });
      return;
    }

    setOauthLoading(true);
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
        setOauthLoading(false);
      }
    } catch {
      setErrorMessage("Gagal memulai sesi login Google. Silakan coba lagi.");
      setOauthLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="login-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="ruangai-modal m-auto w-[calc(100%-2rem)] max-w-[460px] rounded-[24px] border border-[#e8e5dd] bg-pure-white p-0 text-charcoal-ink shadow-[0_24px_70px_rgba(34,44,52,0.22)]"
    >
      <div className="relative px-7 pb-8 pt-9 sm:px-9">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup jendela masuk"
          className="absolute right-5 top-5 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e3e7ec] bg-pure-white text-slate-body transition-colors hover:border-cerulean-sky hover:bg-warm-alabaster hover:text-charcoal-ink"
        >
          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </button>

        <div className="flex justify-center">
          <div className="grid h-16 w-16 place-items-center rounded-full border border-[#e3edf3] bg-warm-alabaster shadow-[0_6px_18px_rgba(45,110,142,0.1)]">
            <Image
              src="/images/ruangai-mark.png"
              alt="RuangAI by CODEPOLITAN"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
            />
          </div>
        </div>

        <h2
          id="login-modal-title"
          className="mt-5 text-center font-display text-[26px] font-extrabold tracking-tight text-charcoal-ink"
        >
          {title}
        </h2>

        <p className="mx-auto mt-2.5 max-w-[36ch] text-center text-[15px] leading-relaxed text-slate-body">
          {subtitle}
        </p>

        <button
          type="button"
          disabled={loading}
          onClick={handleContinueWithGoogle}
          className="mt-7 flex h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#dce1e7] bg-pure-white px-5 text-[15px] font-semibold text-charcoal-ink shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-[border-color,background-color] duration-150 hover:border-cerulean-sky hover:bg-[#f6fbfe] disabled:cursor-wait disabled:opacity-65"
        >
          <GoogleGIcon className="h-5 w-5" />
          <span>
            {loading ? "Menyiapkan sesi..." : "Lanjutkan dengan Google"}
          </span>
        </button>

        {errorMessage ? (
          <p
            role="alert"
            className="mt-3 rounded-sm bg-status-danger-bg px-3.5 py-2 text-center text-xs text-status-danger"
          >
            {errorMessage}
          </p>
        ) : null}

        <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-slate-body">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-cerulean-deep"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>
            {supabaseReady
              ? "Otomatis masuk atau daftar akun baru dengan Google"
              : "Simulasi masuk cepat Google aktif untuk MVP lokal"}
          </span>
        </p>
      </div>
    </dialog>
  );
}
