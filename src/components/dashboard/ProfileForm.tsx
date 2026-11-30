"use client";

import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { updateProfileAction } from "@/app/actions/participant";
import type { DemoProfile } from "@/lib/demo-store";

export function ProfileForm({ initialProfile }: { initialProfile: DemoProfile }) {
  const [certificateName, setCertificateName] = useState(
    initialProfile.certificate_name,
  );
  const [whatsapp, setWhatsapp] = useState(initialProfile.whatsapp_number);
  const [occupation, setOccupation] = useState(initialProfile.occupation);
  const [organization, setOrganization] = useState(initialProfile.organization);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending) return;
    setError(null);
    setSaved(false);

    startTransition(async () => {
      const res = await updateProfileAction({
        certificate_name: certificateName,
        whatsapp_number: whatsapp,
        occupation,
        organization,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setSaved(true);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 space-y-5 rounded-lg border border-[#e6e3db] bg-pure-white p-6"
    >
      <div>
        <label
          htmlFor="profile-email"
          className="block text-sm font-medium text-charcoal-ink"
        >
          Email akun Google
        </label>
        <input
          id="profile-email"
          type="email"
          value={initialProfile.email}
          disabled
          className="mt-1.5 h-11 w-full cursor-not-allowed rounded-sm border border-[#e6e3db] bg-warm-alabaster px-3.5 text-sm text-slate-body"
        />
      </div>

      <div>
        <label
          htmlFor="certificate-name"
          className="block text-sm font-medium text-charcoal-ink"
        >
          Nama lengkap tercetak di sertifikat{" "}
          <span aria-hidden="true" className="text-status-danger">
            *
          </span>
        </label>
        <p id="cert-name-hint" className="mt-1 text-xs text-slate-body">
          Nama ini akan otomatis tampil pada setiap sertifikat partisipasi PDF yang kamu unduh.
        </p>
        <input
          id="certificate-name"
          name="certificate_name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          aria-describedby="cert-name-hint"
          value={certificateName}
          onChange={(e) => {
            setCertificateName(e.target.value);
            if (saved) setSaved(false);
          }}
          className="mt-1.5 h-11 w-full rounded-sm border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink transition-colors focus:border-cerulean-deep focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="whatsapp-number"
          className="block text-sm font-medium text-charcoal-ink"
        >
          Nomor WhatsApp aktif
        </label>
        <input
          id="whatsapp-number"
          name="whatsapp_number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="081234567890"
          value={whatsapp}
          onChange={(e) => {
            setWhatsapp(e.target.value);
            if (saved) setSaved(false);
          }}
          className="mt-1.5 h-11 w-full rounded-sm border border-[#dcdfe4] bg-pure-white px-3.5 text-sm tabular-nums text-charcoal-ink placeholder:text-cool-stone transition-colors focus:border-cerulean-deep focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-occupation"
            className="block text-sm font-medium text-charcoal-ink"
          >
            Profesi atau peran
          </label>
          <input
            id="profile-occupation"
            name="occupation"
            type="text"
            maxLength={80}
            placeholder="Contoh: Product Manager"
            value={occupation}
            onChange={(e) => {
              setOccupation(e.target.value);
              if (saved) setSaved(false);
            }}
            className="mt-1.5 h-11 w-full rounded-sm border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone transition-colors focus:border-cerulean-deep focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="profile-organization"
            className="block text-sm font-medium text-charcoal-ink"
          >
            Instansi atau perusahaan
          </label>
          <input
            id="profile-organization"
            name="organization"
            type="text"
            maxLength={100}
            autoComplete="organization"
            placeholder="Opsional"
            value={organization}
            onChange={(e) => {
              setOrganization(e.target.value);
              if (saved) setSaved(false);
            }}
            className="mt-1.5 h-11 w-full rounded-sm border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone transition-colors focus:border-cerulean-deep focus:outline-none"
          />
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-sm bg-status-danger-bg px-3.5 py-2.5 text-sm text-status-danger"
        >
          {error}
        </p>
      ) : null}

      {saved ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-sm bg-status-success-bg px-3.5 py-2.5 text-sm font-medium text-status-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Profil dan nama sertifikat berhasil disimpan.</span>
        </p>
      ) : null}

      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-11 items-center justify-center rounded-sm bg-cerulean-deep px-5 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink disabled:opacity-70"
        >
          {isPending ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </div>
    </form>
  );
}
