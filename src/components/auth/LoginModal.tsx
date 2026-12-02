"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { AuthFlowPanel, GoogleGIcon } from "@/components/auth/AuthFlowPanel";

export { GoogleGIcon };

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
  subtitle = "Masuk atau daftar akun untuk mengikuti event online & tatap muka, unduh materi PDF, dan klaim sertifikat.",
  onSuccess,
}: LoginModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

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
      className="ruangai-modal m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[460px] overflow-y-auto rounded-[24px] border border-[#e8e5dd] bg-pure-white p-0 text-charcoal-ink shadow-[0_24px_70px_rgba(34,44,52,0.22)]"
    >
      <div className="relative px-6 pb-7 pt-8 sm:px-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup jendela masuk"
          className="absolute right-5 top-5 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e3e7ec] bg-pure-white text-slate-body transition-colors hover:border-cerulean-sky hover:bg-warm-alabaster hover:text-charcoal-ink"
        >
          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </button>

        <div className="flex justify-center">
          <div className="grid h-14 w-14 place-items-center rounded-full border border-[#e3edf3] bg-warm-alabaster shadow-[0_6px_18px_rgba(45,110,142,0.1)]">
            <Image
              src="/images/ruangai-mark.png"
              alt="RuangAI by CODEPOLITAN"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
          </div>
        </div>

        <h2
          id="login-modal-title"
          className="mt-4 text-center font-display text-2xl font-extrabold tracking-tight text-charcoal-ink"
        >
          {title}
        </h2>

        <p className="mx-auto mt-1.5 max-w-[36ch] text-center text-sm leading-relaxed text-slate-body">
          {subtitle}
        </p>

        <AuthFlowPanel
          nextPath={nextPath}
          supabaseReady={supabaseReady}
          onSuccess={onSuccess}
          onClose={onClose}
        />
      </div>
    </dialog>
  );
}
