"use client";

import { useState, useTransition } from "react";
import { ArrowRight, CheckCircle2, Megaphone } from "lucide-react";
import { savePromoBannerAction } from "@/app/actions/admin";
import type { PromoBannerConfig } from "@/lib/promo-banner";

export function PromoBannerForm({
  initialConfig,
}: {
  initialConfig: PromoBannerConfig;
}) {
  const [enabled, setEnabled] = useState(initialConfig.enabled);
  const [text, setText] = useState(initialConfig.text);
  const [linkLabel, setLinkLabel] = useState(initialConfig.link_label);
  const [linkUrl, setLinkUrl] = useState(initialConfig.link_url);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending) return;
    setError(null);
    setSaved(false);

    startTransition(async () => {
      const res = await savePromoBannerAction({
        enabled,
        text,
        link_label: linkLabel,
        link_url: linkUrl,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setSaved(true);
    });
  }

  return (
    <section className="rounded-xl border border-[#e6e3db] bg-pure-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-whisper-border pb-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-soft-apricot text-tangerine-deep">
            <Megaphone className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-charcoal-ink">
              Banner Promo Atas Landing Page
            </h2>
            <p className="text-xs text-slate-body">
              Tampil di baris paling atas halaman utama untuk info promo, diskon, atau tautan penting.
            </p>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-charcoal-ink">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => {
              setEnabled(e.target.checked);
              if (saved) setSaved(false);
            }}
            className="h-4 w-4 rounded accent-cerulean-deep"
          />
          <span>Aktifkan banner</span>
        </label>
      </div>

      {/* Live Preview Strip */}
      {enabled && text.trim() ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-cerulean-deep/20 bg-cerulean-deep px-4 py-2 text-center text-xs text-[#eaf6fb]">
          <span>{text}</span>
          {linkUrl.trim() ? (
            <span className="ml-2 inline-flex items-center gap-1 font-semibold text-[#FFE4D7] underline">
              <span>{linkLabel.trim() || "Lihat promo"}</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </span>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="promo-banner-text"
            className="block text-xs font-medium text-charcoal-ink"
          >
            Teks info promo atau diskon
          </label>
          <input
            id="promo-banner-text"
            type="text"
            maxLength={220}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (saved) setSaved(false);
            }}
            placeholder="Contoh: Promo Spesial: Pakai kode RUANGAI20 untuk diskon 20% semua kelas"
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="promo-banner-link-label"
              className="block text-xs font-medium text-charcoal-ink"
            >
              Teks link (opsional)
            </label>
            <input
              id="promo-banner-link-label"
              type="text"
              maxLength={60}
              value={linkLabel}
              onChange={(e) => {
                setLinkLabel(e.target.value);
                if (saved) setSaved(false);
              }}
              placeholder="Contoh: Klaim promo sekarang"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="promo-banner-link-url"
              className="block text-xs font-medium text-charcoal-ink"
            >
              URL tujuan link (opsional)
            </label>
            <input
              id="promo-banner-link-url"
              type="text"
              maxLength={300}
              value={linkUrl}
              onChange={(e) => {
                setLinkUrl(e.target.value);
                if (saved) setSaved(false);
              }}
              placeholder="/events atau https://..."
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
            />
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg bg-status-danger-bg px-3.5 py-2.5 text-xs text-status-danger"
          >
            {error}
          </p>
        ) : null}

        {saved ? (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 rounded-lg bg-status-success-bg px-3.5 py-2 text-xs font-medium text-status-success"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Banner promo landing page berhasil diperbarui.</span>
          </p>
        ) : null}

        <div>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-cerulean-deep px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink disabled:opacity-70"
          >
            {isPending ? "Menyimpan..." : "Simpan banner promo"}
          </button>
        </div>
      </form>
    </section>
  );
}
