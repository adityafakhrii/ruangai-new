"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  completeEmailAuthAction,
  simulateGoogleSignInAction,
} from "@/app/actions/auth";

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

interface AuthFlowPanelProps {
  nextPath?: string;
  supabaseReady?: boolean;
  onSuccess?: () => void;
  onClose?: () => void;
}

export function AuthFlowPanel({
  nextPath = "/dashboard",
  supabaseReady = false,
  onSuccess,
  onClose,
}: AuthFlowPanelProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [step, setStep] = useState<"form" | "otp">("form");

  // Login / Register fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // 6-digit OTP state
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendNotice, setResendNotice] = useState<string | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const [oauthLoading, setOauthLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const loading = oauthLoading || isPending;

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setTimeout(
      () => setResendCooldown((prev) => Math.max(0, prev - 1)),
      1000,
    );
    return () => window.clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (step === "otp") {
      window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
    }
  }, [step]);

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setStep("form");
    setErrorMessage(null);
    setResendNotice(null);
  }

  async function handleContinueWithGoogle() {
    setErrorMessage(null);

    if (!supabaseReady) {
      startTransition(async () => {
        const res = await simulateGoogleSignInAction(
          nextPath,
          onSuccess ? { noRedirect: true } : undefined,
        );
        if (res && "error" in res && res.error) {
          setErrorMessage(res.error);
          return;
        }
        if (onSuccess) {
          onClose?.();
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

  function handleLoginSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setErrorMessage(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Masukkan alamat email yang valid.");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("Password minimal 6 karakter.");
      return;
    }

    startTransition(async () => {
      const res = await completeEmailAuthAction({
        mode: "login",
        email,
        password,
        nextPath,
        noRedirect: Boolean(onSuccess),
      });
      if (res?.error) {
        setErrorMessage(res.error);
        return;
      }
      if (onSuccess) {
        onClose?.();
        onSuccess();
      }
    });
  }

  function handleRegisterStepSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setErrorMessage(null);

    if (name.trim().length < 2) {
      setErrorMessage("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Masukkan alamat email yang valid.");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("Password minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi password belum cocok dengan password.");
      return;
    }

    setOtpDigits(["", "", "", "", "", ""]);
    setResendCooldown(30);
    setResendNotice(null);
    setStep("otp");
  }

  function handleOtpChange(index: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      setOtpDigits((prev) => prev.map((d, i) => (i === index ? "" : d)));
      return;
    }

    // Handle multi-digit paste
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split("");
      setOtpDigits((prev) => prev.map((_, i) => chars[i] ?? ""));
      const focusIdx = Math.min(5, chars.length - 1);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    setOtpDigits((prev) => prev.map((d, i) => (i === index ? clean : d)));
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setErrorMessage(null);

    const code = otpDigits.join("");
    if (code.length !== 6) {
      setErrorMessage("Lengkapi 6 digit kode OTP terlebih dahulu.");
      return;
    }

    startTransition(async () => {
      const res = await completeEmailAuthAction({
        mode: "register",
        name,
        email,
        password,
        otpCode: code,
        nextPath,
        noRedirect: Boolean(onSuccess),
      });
      if (res?.error) {
        setErrorMessage(res.error);
        return;
      }
      if (onSuccess) {
        onClose?.();
        onSuccess();
      }
    });
  }

  function handleResendOtp() {
    if (resendCooldown > 0) return;
    setResendCooldown(30);
    setResendNotice(`Kode OTP baru sudah dikirim ke ${email}.`);
  }

  // OTP Verification Step
  if (mode === "register" && step === "otp") {
    const codeComplete = otpDigits.every((d) => d.length === 1);
    return (
      <form onSubmit={handleVerifyOtp} className="mt-5 space-y-5">
        <div className="rounded-xl border border-[#dce6ec] bg-[#f4fafd] p-4 text-center">
          <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-pure-white text-cerulean-deep shadow-2xs">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-2.5 text-sm font-bold text-charcoal-ink">
            Verifikasi OTP Email
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-body">
            Kami mengirim 6 digit kode OTP ke{" "}
            <span className="font-semibold text-charcoal-ink">{email}</span>.
          </p>
          {!supabaseReady ? (
            <p className="mt-1.5 text-[11px] font-medium text-cerulean-deep">
              Mode simulasi: kamu bisa memasukkan 6 digit angka apa saja.
            </p>
          ) : null}
        </div>

        <div>
          <span className="block text-center text-xs font-medium text-slate-body">
            Masukkan 6 digit kode OTP
          </span>
          <div className="mt-2.5 grid grid-cols-6 gap-2">
            {otpDigits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  otpRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={idx === 0 ? "one-time-code" : "off"}
                maxLength={6}
                aria-label={`Digit OTP ${idx + 1}`}
                value={digit}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                className="h-12 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white text-center text-lg font-bold tabular-nums text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            ))}
          </div>
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="rounded-lg bg-status-danger-bg px-3.5 py-2 text-center text-xs font-medium text-status-danger"
          >
            {errorMessage}
          </p>
        ) : null}

        {resendNotice ? (
          <p
            role="status"
            className="flex items-center justify-center gap-1.5 rounded-lg bg-status-success-bg px-3 py-2 text-xs font-medium text-status-success"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{resendNotice}</span>
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading || !codeComplete}
          className="flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-vibrant-tangerine px-5 text-sm font-semibold text-pure-white shadow-[0_6px_18px_rgba(249,110,43,0.2)] transition-colors hover:bg-tangerine-deep disabled:cursor-not-allowed disabled:opacity-55"
        >
          {loading ? "Memverifikasi..." : "Verifikasi & buat akun"}
        </button>

        <div className="flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setStep("form");
              setErrorMessage(null);
            }}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold text-slate-body hover:text-charcoal-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ubah email</span>
          </button>

          <button
            type="button"
            disabled={resendCooldown > 0}
            onClick={handleResendOtp}
            className="cursor-pointer font-semibold text-cerulean-deep hover:text-charcoal-ink disabled:cursor-not-allowed disabled:text-slate-body"
          >
            {resendCooldown > 0
              ? `Kirim ulang (${resendCooldown}d)`
              : "Kirim ulang OTP"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-5">
      {/* Mode Tabs: Masuk / Daftar */}
      <div
        role="tablist"
        aria-label="Pilih masuk atau daftar akun"
        className="grid grid-cols-2 rounded-full border border-[#e3e0d8] bg-warm-alabaster p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => switchMode("login")}
          className={`h-10 cursor-pointer rounded-full text-xs font-semibold transition-colors ${
            mode === "login"
              ? "bg-pure-white text-cerulean-deep shadow-xs"
              : "text-slate-body hover:text-charcoal-ink"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => switchMode("register")}
          className={`h-10 cursor-pointer rounded-full text-xs font-semibold transition-colors ${
            mode === "register"
              ? "bg-pure-white text-cerulean-deep shadow-xs"
              : "text-slate-body hover:text-charcoal-ink"
          }`}
        >
          Daftar akun
        </button>
      </div>

      {mode === "login" ? (
        <form onSubmit={handleLoginSubmit} className="mt-5 space-y-3.5">
          <div>
            <label
              htmlFor="auth-login-email"
              className="block text-xs font-medium text-charcoal-ink"
            >
              Email
            </label>
            <input
              id="auth-login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="mt-1 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
            />
          </div>

          <div>
            <label
              htmlFor="auth-login-password"
              className="block text-xs font-medium text-charcoal-ink"
            >
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="auth-login-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-3.5 pr-12 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Lihat password"
                }
                className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-slate-body hover:text-charcoal-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMessage ? (
            <p
              role="alert"
              className="rounded-lg bg-status-danger-bg px-3.5 py-2 text-center text-xs font-medium text-status-danger"
            >
              {errorMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-vibrant-tangerine px-5 text-sm font-semibold text-pure-white shadow-[0_6px_18px_rgba(249,110,43,0.18)] transition-colors hover:bg-tangerine-deep disabled:cursor-wait disabled:opacity-65"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegisterStepSubmit} className="mt-5 space-y-3">
          <div>
            <label
              htmlFor="auth-reg-name"
              className="block text-xs font-medium text-charcoal-ink"
            >
              Nama lengkap
            </label>
            <input
              id="auth-reg-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkap kamu"
              className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
            />
          </div>

          <div>
            <label
              htmlFor="auth-reg-email"
              className="block text-xs font-medium text-charcoal-ink"
            >
              Email aktif
            </label>
            <input
              id="auth-reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="mt-1 h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
            />
          </div>

          <div>
            <label
              htmlFor="auth-reg-password"
              className="block text-xs font-medium text-charcoal-ink"
            >
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="auth-reg-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-3.5 pr-12 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Lihat password"
                }
                className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-slate-body hover:text-charcoal-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-reg-confirm"
              className="block text-xs font-medium text-charcoal-ink"
            >
              Konfirmasi password
            </label>
            <div className="relative mt-1">
              <input
                id="auth-reg-confirm"
                type={showConfirm ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password kamu"
                className="h-10 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-3.5 pr-10 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label={
                  showConfirm
                    ? "Sembunyikan konfirmasi password"
                    : "Lihat konfirmasi password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-body hover:text-charcoal-ink"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMessage ? (
            <p
              role="alert"
              className="rounded-lg bg-status-danger-bg px-3.5 py-2 text-center text-xs font-medium text-status-danger"
            >
              {errorMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-vibrant-tangerine px-5 text-sm font-semibold text-pure-white shadow-[0_6px_18px_rgba(249,110,43,0.18)] transition-colors hover:bg-tangerine-deep disabled:cursor-wait disabled:opacity-65"
          >
            Lanjut & kirim kode OTP
          </button>
        </form>
      )}

      {/* Divider */}
      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-whisper-border" aria-hidden="true" />
        <span className="text-xs text-slate-body">atau</span>
        <span className="h-px flex-1 bg-whisper-border" aria-hidden="true" />
      </div>

      {/* Google OAuth / Fast Demo */}
      <button
        type="button"
        disabled={loading}
        onClick={handleContinueWithGoogle}
        className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#dce1e7] bg-pure-white px-5 text-sm font-semibold text-charcoal-ink shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-[border-color,background-color] duration-150 hover:border-cerulean-sky hover:bg-[#f6fbfe] disabled:cursor-wait disabled:opacity-65"
      >
        <GoogleGIcon className="h-4.5 w-4.5" />
        <span>
          {loading ? "Menyiapkan sesi..." : "Lanjutkan dengan Google"}
        </span>
      </button>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-body">
        <ShieldCheck
          className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>
          {supabaseReady
            ? "Akun kamu aman dan terhubung ke dashboard RuangAI"
            : "Mode simulasi aktif: login & verifikasi OTP langsung berjalan lokal"}
        </span>
      </p>
    </div>
  );
}
