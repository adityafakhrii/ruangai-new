"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { updateProfileAction } from "@/app/actions/participant";
import { CustomSelect } from "@/components/ui/CustomSelect";
import type { DemoProfile } from "@/lib/demo-store";
import {
  CITY_OPTIONS,
  CITY_PRESETS,
  OTHER_OPTION_VALUE,
  PROFESSION_OPTIONS,
  PROFESSION_PRESETS,
  REFERRAL_OPTIONS,
  REFERRAL_PRESETS,
} from "@/lib/onboarding-options";

function initSelectField(
  value: string | undefined,
  presets: readonly string[],
  fallbackPreset = "",
) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) {
    return { select: fallbackPreset, custom: "" };
  }
  if (presets.includes(trimmed)) {
    return { select: trimmed, custom: "" };
  }
  return { select: OTHER_OPTION_VALUE, custom: trimmed };
}

interface ProfileFormProps {
  initialProfile: DemoProfile;
  registeredCount?: number;
  certificatesCount?: number;
  certificateNameLocked?: boolean;
}

export function ProfileForm({
  initialProfile,
  registeredCount = 0,
  certificatesCount = 0,
  certificateNameLocked = false,
}: ProfileFormProps) {
  const initCity = initSelectField(initialProfile.city, CITY_PRESETS);
  const initProf = initSelectField(
    initialProfile.occupation,
    PROFESSION_PRESETS,
    PROFESSION_PRESETS[0],
  );
  const initRef = initSelectField(
    initialProfile.referral_source,
    REFERRAL_PRESETS,
  );

  const [certificateName, setCertificateName] = useState(
    initialProfile.certificate_name,
  );
  const [whatsapp, setWhatsapp] = useState(initialProfile.whatsapp_number);
  const [citySelect, setCitySelect] = useState<string>(initCity.select);
  const [customCity, setCustomCity] = useState(initCity.custom);
  const [selectedProfession, setSelectedProfession] = useState<string>(
    initProf.select,
  );
  const [customOccupation, setCustomOccupation] = useState(initProf.custom);
  const [organization, setOrganization] = useState(initialProfile.organization);
  const [referralSelect, setReferralSelect] = useState<string>(initRef.select);
  const [customReferral, setCustomReferral] = useState(initRef.custom);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const resolvedCity =
    citySelect === OTHER_OPTION_VALUE ? customCity.trim() : citySelect;
  const resolvedOccupation =
    selectedProfession === OTHER_OPTION_VALUE
      ? customOccupation.trim()
      : selectedProfession;
  const resolvedReferral =
    referralSelect === OTHER_OPTION_VALUE
      ? customReferral.trim()
      : referralSelect;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending) return;
    setError(null);
    setSaved(false);

    if (selectedProfession === OTHER_OPTION_VALUE && !customOccupation.trim()) {
      setError("Tuliskan profesi atau pekerjaanmu terlebih dahulu.");
      return;
    }
    if (citySelect === OTHER_OPTION_VALUE && !customCity.trim()) {
      setError("Tuliskan kota domisilimu terlebih dahulu.");
      return;
    }
    if (referralSelect === OTHER_OPTION_VALUE && !customReferral.trim()) {
      setError("Tuliskan dari mana kamu tahu RuangAI terlebih dahulu.");
      return;
    }

    startTransition(async () => {
      const res = await updateProfileAction({
        certificate_name: certificateNameLocked
          ? initialProfile.certificate_name
          : certificateName,
        whatsapp_number: whatsapp,
        city: resolvedCity,
        occupation: resolvedOccupation,
        organization,
        referral_source: resolvedReferral,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setSaved(true);
    });
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left 7 Cols: Profile & Certificate Settings Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-[#e6e3db] bg-pure-white p-6 sm:p-7 lg:col-span-7"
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
            className="mt-1.5 h-11 w-full cursor-not-allowed rounded-[10px] border border-[#e6e3db] bg-warm-alabaster px-3.5 text-sm text-slate-body"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="certificate-name"
              className="block text-sm font-medium text-charcoal-ink"
            >
              Nama lengkap tercetak di sertifikat{" "}
              <span aria-hidden="true" className="text-status-danger">
                *
              </span>
            </label>
            {certificateNameLocked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-warning-bg px-2.5 py-0.5 text-xs font-semibold text-status-warning">
                <Lock className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                <span>Terkunci permanen</span>
              </span>
            ) : null}
          </div>
          <p id="cert-name-hint" className="mt-1 text-xs text-slate-body">
            {certificateNameLocked
              ? "Nama sertifikat sudah dikunci permanen karena Anda sudah pernah menerbitkan sertifikat pertama. Informasi kontak dan profesi di bawah tetap dapat diperbarui."
              : "Nama ini otomatis dicetak pada sertifikat PDF. Anda masih dapat mengubahnya sebelum menerbitkan sertifikat pertama."}
          </p>
          <input
            id="certificate-name"
            name="certificate_name"
            type="text"
            required
            disabled={certificateNameLocked}
            minLength={2}
            maxLength={100}
            autoComplete="name"
            aria-describedby="cert-name-hint"
            value={certificateName}
            onChange={(e) => {
              if (certificateNameLocked) return;
              setCertificateName(e.target.value);
              if (saved) setSaved(false);
            }}
            className={`mt-1.5 h-11 w-full rounded-[10px] border px-3.5 text-sm transition-colors ${
              certificateNameLocked
                ? "cursor-not-allowed border-[#e6e3db] bg-warm-alabaster text-slate-body"
                : "border-[#dcdfe4] bg-pure-white text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
            }`}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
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
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm tabular-nums text-charcoal-ink placeholder:text-cool-stone transition-colors focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
            />
          </div>

          <div>
            <CustomSelect
              id="profile-city-select"
              label="Domisili kota"
              placeholder="Pilih kota domisili"
              value={citySelect}
              options={CITY_OPTIONS}
              onChange={(val) => {
                setCitySelect(val);
                if (saved) setSaved(false);
              }}
            />
            {citySelect === OTHER_OPTION_VALUE ? (
              <input
                id="profile-city-custom"
                name="city"
                type="text"
                maxLength={80}
                required
                placeholder="Ketik kota domisili"
                value={customCity}
                onChange={(e) => {
                  setCustomCity(e.target.value);
                  if (saved) setSaved(false);
                }}
                className="mt-2.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone transition-colors focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <CustomSelect
              id="profile-occupation-select"
              label="Profesi atau pekerjaan"
              value={selectedProfession}
              options={PROFESSION_OPTIONS}
              onChange={(val) => {
                setSelectedProfession(val);
                if (saved) setSaved(false);
              }}
            />

            {selectedProfession === OTHER_OPTION_VALUE ? (
              <input
                id="profile-occupation-custom"
                name="occupation"
                type="text"
                maxLength={80}
                required
                placeholder="Tulis profesi atau pekerjaanmu"
                value={customOccupation}
                onChange={(e) => {
                  setCustomOccupation(e.target.value);
                  if (saved) setSaved(false);
                }}
                className="mt-2.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone transition-colors focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
              />
            ) : null}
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
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone transition-colors focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
            />
          </div>
        </div>

        <div>
          <CustomSelect
            id="profile-referral-select"
            label="Tahu RuangAI dari mana?"
            placeholder="Pilih sumber informasi"
            value={referralSelect}
            options={REFERRAL_OPTIONS}
            onChange={(val) => {
              setReferralSelect(val);
              if (saved) setSaved(false);
            }}
          />
          {referralSelect === OTHER_OPTION_VALUE ? (
            <input
              id="profile-referral-custom"
              name="referral_source"
              type="text"
              maxLength={120}
              required
              placeholder="Tulis sumber informasi RuangAI"
              value={customReferral}
              onChange={(e) => {
                setCustomReferral(e.target.value);
                if (saved) setSaved(false);
              }}
              className="mt-2.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink placeholder:text-cool-stone transition-colors focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
            />
          ) : null}
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg bg-status-danger-bg px-3.5 py-2.5 text-sm text-status-danger"
          >
            {error}
          </p>
        ) : null}

        {saved ? (
          <p
            role="status"
            className="flex items-center gap-2 rounded-lg bg-status-success-bg px-3.5 py-2.5 text-sm font-medium text-status-success"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Profil dan nama sertifikat berhasil disimpan.</span>
          </p>
        ) : null}

        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-cerulean-deep px-6 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink disabled:opacity-70"
          >
            {isPending ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </div>
      </form>

      {/* Right 5 Cols: Live Certificate Preview & Account Summary */}
      <aside className="space-y-5 lg:col-span-5">
        <div className="rounded-xl border border-[#cde1ec] bg-pure-white p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cerulean-deep">
              <Award className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Pratinjau nama sertifikat</span>
            </span>
            <span className="rounded-full bg-soft-mist px-2.5 py-0.5 text-[11px] font-semibold text-cerulean-deep">
              Otomatis A4 PDF
            </span>
          </div>

          <div className="mt-4 rounded-xl border border-cerulean-sky/60 bg-warm-alabaster p-5">
            <p className="text-[11px] font-semibold text-tangerine-deep">
              Sertifikat Partisipasi · RuangAI by CODEPOLITAN
            </p>
            <p className="mt-3 text-xs text-slate-body">Diberikan kepada</p>
            <p className="mt-1 break-words font-display text-xl font-bold tracking-tight text-charcoal-ink">
              {certificateName.trim() || "Nama Lengkap Peserta"}
            </p>
            <p className="mt-2 text-xs text-slate-body">
              {resolvedOccupation || "Pembelajar AI"}
              {organization.trim() ? ` · ${organization.trim()}` : ""}
            </p>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-body">
            Periksa kembali ejaan nama beserta gelar sebelum mengunduh sertifikat event.
          </p>
        </div>

        <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-6">
          <h2 className="text-base font-semibold text-charcoal-ink">
            Ringkasan akun belajar
          </h2>

          <dl className="mt-4 space-y-3 border-y border-whisper-border py-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="inline-flex items-center gap-2 text-slate-body">
                <ShieldCheck className="h-4 w-4 text-status-success" aria-hidden="true" />
                <span>Status akun</span>
              </dt>
              <dd className="font-semibold text-status-success">
                Google terhubung
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="inline-flex items-center gap-2 text-slate-body">
                <CalendarCheck className="h-4 w-4 text-cerulean-deep" aria-hidden="true" />
                <span>Event terdaftar</span>
              </dt>
              <dd className="tabular-nums font-semibold text-charcoal-ink">
                {registeredCount} event
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="inline-flex items-center gap-2 text-slate-body">
                <Award className="h-4 w-4 text-vibrant-tangerine" aria-hidden="true" />
                <span>Sertifikat siap</span>
              </dt>
              <dd className="tabular-nums font-semibold text-charcoal-ink">
                {certificatesCount} sertifikat
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href="/dashboard"
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#dce1e7] bg-pure-white px-4 py-2 text-xs font-semibold text-charcoal-ink transition-colors hover:border-cerulean-sky hover:text-cerulean-deep"
            >
              Lihat event saya
            </Link>
            <Link
              href="/events"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-soft-mist px-4 py-2 text-xs font-semibold text-cerulean-deep transition-colors hover:bg-cerulean-sky/50"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cari jadwal event</span>
            </Link>
          </div>
        </div>

        {initialProfile.ai_survey ? (
          <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-6">
            <h2 className="text-base font-semibold text-charcoal-ink">
              Profil belajar AI Anda
            </h2>
            <dl className="mt-3.5 space-y-3 text-xs">
              <div>
                <dt className="font-medium text-slate-body">Pengalaman AI</dt>
                <dd className="mt-0.5 font-semibold text-charcoal-ink">
                  {initialProfile.ai_survey.frequency}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-body">Tujuan belajar</dt>
                <dd className="mt-0.5 font-semibold text-charcoal-ink">
                  {initialProfile.ai_survey.goal}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-body">Topik prioritas</dt>
                <dd className="mt-0.5 font-semibold text-charcoal-ink">
                  {initialProfile.ai_survey.priority_topic}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
