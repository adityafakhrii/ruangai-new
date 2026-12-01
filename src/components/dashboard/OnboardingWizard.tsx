"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { completeOnboardingAction } from "@/app/actions/participant";
import { CustomSelect } from "@/components/ui/CustomSelect";
import type { DemoProfile } from "@/lib/demo-store";
import {
  AI_SURVEY_QUESTIONS,
  CITY_OPTIONS,
  CITY_PRESETS,
  OTHER_OPTION_VALUE,
  PROFESSION_OPTIONS,
  PROFESSION_PRESETS,
  REFERRAL_OPTIONS,
  REFERRAL_PRESETS,
} from "@/lib/onboarding-options";

function initDropdownState(
  initialValue: string | undefined,
  presets: readonly string[],
) {
  const val = initialValue?.trim() ?? "";
  if (!val) {
    return { select: "", custom: "" };
  }
  if (presets.includes(val)) {
    return { select: val, custom: "" };
  }
  return { select: OTHER_OPTION_VALUE, custom: val };
}

interface OnboardingWizardProps {
  initialProfile: DemoProfile;
  contextLabel?: string;
}

export function OnboardingWizard({
  initialProfile,
  contextLabel = "Setelah selesai, Anda dapat langsung mengakses kelas dan sertifikat.",
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const initCity = initDropdownState(initialProfile.city, CITY_PRESETS);
  const initProf = initDropdownState(
    initialProfile.occupation,
    PROFESSION_PRESETS,
  );
  const initRef = initDropdownState(
    initialProfile.referral_source,
    REFERRAL_PRESETS,
  );

  const [whatsapp, setWhatsapp] = useState(initialProfile.whatsapp_number || "");
  const [citySelect, setCitySelect] = useState(initCity.select);
  const [cityCustom, setCityCustom] = useState(initCity.custom);
  const [profSelect, setProfSelect] = useState(initProf.select);
  const [profCustom, setProfCustom] = useState(initProf.custom);
  const [organization, setOrganization] = useState(
    initialProfile.organization || "",
  );
  const [refSelect, setRefSelect] = useState(initRef.select);
  const [refCustom, setRefCustom] = useState(initRef.custom);

  const [surveyChoice, setSurveyChoice] = useState<{
    frequency: string;
    goal: string;
    priority_topic: string;
  }>({
    frequency: initialProfile.ai_survey?.frequency ?? "",
    goal: initialProfile.ai_survey?.goal ?? "",
    priority_topic: initialProfile.ai_survey?.priority_topic ?? "",
  });

  const [surveyCustom, setSurveyCustom] = useState<{
    frequency: string;
    goal: string;
    priority_topic: string;
  }>({
    frequency: "",
    goal: "",
    priority_topic: "",
  });

  const resolvedCity =
    citySelect === OTHER_OPTION_VALUE ? cityCustom.trim() : citySelect.trim();
  const resolvedProf =
    profSelect === OTHER_OPTION_VALUE ? profCustom.trim() : profSelect.trim();
  const resolvedRef =
    refSelect === OTHER_OPTION_VALUE ? refCustom.trim() : refSelect.trim();

  function handleNextStep(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const waClean = whatsapp.trim();
    if (!/^[+0-9\s-]{8,24}$/.test(waClean)) {
      setError("Masukkan nomor WhatsApp aktif yang valid (minimal 8 digit).");
      return;
    }
    if (!resolvedCity) {
      setError("Pilih atau ketik domisili kota Anda.");
      return;
    }
    if (!resolvedProf) {
      setError("Pilih atau ketik profesi / pekerjaan Anda.");
      return;
    }
    if (!organization.trim()) {
      setError("Tuliskan nama instansi, usaha, kampus, atau komunitas Anda.");
      return;
    }
    if (!resolvedRef) {
      setError("Pilih atau ketik dari mana Anda mengetahui RuangAI.");
      return;
    }

    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resolveSurveyAnswer(id: "frequency" | "goal" | "priority_topic") {
    const choice = surveyChoice[id];
    if (choice === OTHER_OPTION_VALUE) {
      return surveyCustom[id].trim();
    }
    return choice.trim();
  }

  function handleCompleteSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending) return;
    setError(null);

    const frequency = resolveSurveyAnswer("frequency");
    const goal = resolveSurveyAnswer("goal");
    const priority_topic = resolveSurveyAnswer("priority_topic");

    if (!frequency) {
      setError("Silakan jawab pertanyaan 1 terlebih dahulu.");
      return;
    }
    if (!goal) {
      setError("Silakan jawab pertanyaan 2 terlebih dahulu.");
      return;
    }
    if (!priority_topic) {
      setError("Silakan jawab pertanyaan 3 terlebih dahulu.");
      return;
    }

    startTransition(async () => {
      const res = await completeOnboardingAction({
        whatsapp_number: whatsapp.trim(),
        city: resolvedCity,
        occupation: resolvedProf,
        organization: organization.trim(),
        referral_source: resolvedRef,
        ai_survey: {
          frequency,
          goal,
          priority_topic,
        },
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="mx-auto max-w-[760px] py-4 sm:py-6">
      <div className="rounded-[24px] border border-[#e3e0d8] bg-pure-white p-6 shadow-[0_18px_50px_rgba(34,44,52,0.08)] sm:p-9">
        {/* Top Brand + Step Indicator */}
        <div className="flex flex-col justify-between gap-4 border-b border-whisper-border pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#e3edf3] bg-warm-alabaster">
              <Image
                src="/images/ruangai-mark.png"
                alt="RuangAI"
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
            </div>
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-cerulean-deep">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pendaftaran Akun Baru</span>
              </p>
              <p className="text-sm font-semibold text-charcoal-ink">
                Halo, {initialProfile.certificate_name || initialProfile.full_name}
              </p>
            </div>
          </div>

          <div
            aria-label="Tahap pengisian data"
            className="flex items-center gap-2"
          >
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                step === 1
                  ? "bg-cerulean-deep text-pure-white"
                  : "bg-status-success-bg text-status-success"
              }`}
            >
              {step === 2 ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <span>1.</span>
              )}
              <span>Data Peserta</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                step === 2
                  ? "bg-cerulean-deep text-pure-white"
                  : "border border-[#e3e0d8] bg-warm-alabaster text-slate-body"
              }`}
            >
              <span>2.</span>
              <span>Survei AI</span>
            </span>
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleNextStep} className="mt-6 space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-[26px]">
                Lengkapi data peserta terlebih dahulu
              </h1>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate-body">
                {contextLabel}
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="onb-whatsapp"
                  className="block text-sm font-semibold text-charcoal-ink"
                >
                  Nomor WhatsApp aktif *
                </label>
                <p className="mt-0.5 text-xs text-slate-body">
                  Untuk pengingat jadwal & informasi sertifikat.
                </p>
                <input
                  id="onb-whatsapp"
                  type="tel"
                  inputMode="tel"
                  required
                  placeholder="Contoh: 081234567890"
                  value={whatsapp}
                  onChange={(e) => {
                    setWhatsapp(e.target.value);
                    if (error) setError(null);
                  }}
                  className="mt-1.5 h-12 w-full rounded-[12px] border border-[#dcdfe4] bg-pure-white px-4 text-[15px] tabular-nums text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
                />
              </div>

              <div>
                <CustomSelect
                  id="onb-city"
                  label="Domisili kota *"
                  placeholder="Pilih kota domisili"
                  value={citySelect}
                  options={CITY_OPTIONS}
                  onChange={(val) => {
                    setCitySelect(val);
                    if (error) setError(null);
                  }}
                />
                {citySelect === OTHER_OPTION_VALUE ? (
                  <input
                    id="onb-city-custom"
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Ketik kota atau kabupaten Anda"
                    value={cityCustom}
                    onChange={(e) => {
                      setCityCustom(e.target.value);
                      if (error) setError(null);
                    }}
                    className="mt-2.5 h-11 w-full rounded-[12px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
                  />
                ) : null}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <CustomSelect
                  id="onb-profession"
                  label="Profesi atau pekerjaan *"
                  placeholder="Pilih profesi / pekerjaan"
                  value={profSelect}
                  options={PROFESSION_OPTIONS}
                  onChange={(val) => {
                    setProfSelect(val);
                    if (error) setError(null);
                  }}
                />
                {profSelect === OTHER_OPTION_VALUE ? (
                  <input
                    id="onb-profession-custom"
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Ketik profesi atau pekerjaan Anda"
                    value={profCustom}
                    onChange={(e) => {
                      setProfCustom(e.target.value);
                      if (error) setError(null);
                    }}
                    className="mt-2.5 h-11 w-full rounded-[12px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
                  />
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="onb-organization"
                  className="block text-sm font-medium text-charcoal-ink"
                >
                  Instansi / Perusahaan / Kampus *
                </label>
                <input
                  id="onb-organization"
                  type="text"
                  required
                  maxLength={100}
                  placeholder="Contoh: PT Maju Jaya, ITB, UMKM, atau Umum"
                  value={organization}
                  onChange={(e) => {
                    setOrganization(e.target.value);
                    if (error) setError(null);
                  }}
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
                />
              </div>
            </div>

            <div>
              <CustomSelect
                id="onb-referral"
                label="Tahu RuangAI dari mana? *"
                placeholder="Pilih sumber informasi"
                value={refSelect}
                options={REFERRAL_OPTIONS}
                onChange={(val) => {
                  setRefSelect(val);
                  if (error) setError(null);
                }}
              />
              {refSelect === OTHER_OPTION_VALUE ? (
                <input
                  id="onb-referral-custom"
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Ketik dari mana Anda mengetahui RuangAI"
                  value={refCustom}
                  onChange={(e) => {
                    setRefCustom(e.target.value);
                    if (error) setError(null);
                  }}
                  className="mt-2.5 h-11 w-full rounded-[12px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
                />
              ) : null}
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-xl bg-status-danger-bg px-4 py-3 text-sm font-medium text-status-danger"
              >
                {error}
              </p>
            ) : null}

            <div className="flex justify-end border-t border-whisper-border pt-5">
              <button
                type="submit"
                className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-vibrant-tangerine px-7 py-2.5 text-[15px] font-bold text-pure-white transition-colors hover:bg-tangerine-deep"
              >
                <span>Lanjut ke Survei AI</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCompleteSubmit} className="mt-6 space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-[26px]">
                Survei singkat penggunaan AI
              </h1>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate-body">
                Cukup 3 pertanyaan agar kami dapat menyesuaikan level dan topik belajar AI untuk Anda.
              </p>
            </div>

            <div className="space-y-6">
              {AI_SURVEY_QUESTIONS.map((q, qIdx) => {
                const chosen = surveyChoice[q.id];
                return (
                  <fieldset
                    key={q.id}
                    className="rounded-2xl border border-[#e6e3db] bg-warm-alabaster/55 p-5"
                  >
                    <legend className="text-base font-bold leading-snug text-charcoal-ink sm:text-[17px]">
                      {qIdx + 1}. {q.question}
                    </legend>

                    <div className="mt-3.5 space-y-2.5">
                      {q.options.map((opt) => {
                        const checked = chosen === opt;
                        return (
                          <label
                            key={opt}
                            className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-[15px] transition-colors ${
                              checked
                                ? "border-cerulean-deep bg-[#eef7fb] font-semibold text-charcoal-ink"
                                : "border-[#e3e0d8] bg-pure-white text-charcoal-ink hover:border-cerulean-sky"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`survey-${q.id}`}
                              value={opt}
                              checked={checked}
                              onChange={() => {
                                setSurveyChoice((prev) => ({
                                  ...prev,
                                  [q.id]: opt,
                                }));
                                if (error) setError(null);
                              }}
                              className="h-4 w-4 shrink-0 accent-cerulean-deep"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}

                      {/* Other option with free text input */}
                      <div
                        className={`rounded-xl border px-4 py-2.5 transition-colors ${
                          chosen === OTHER_OPTION_VALUE
                            ? "border-cerulean-deep bg-[#eef7fb]"
                            : "border-[#e3e0d8] bg-pure-white hover:border-cerulean-sky"
                        }`}
                      >
                        <label className="flex cursor-pointer items-center gap-3 text-[15px] text-charcoal-ink">
                          <input
                            type="radio"
                            name={`survey-${q.id}`}
                            value={OTHER_OPTION_VALUE}
                            checked={chosen === OTHER_OPTION_VALUE}
                            onChange={() => {
                              setSurveyChoice((prev) => ({
                                ...prev,
                                [q.id]: OTHER_OPTION_VALUE,
                              }));
                              if (error) setError(null);
                            }}
                            className="h-4 w-4 shrink-0 accent-cerulean-deep"
                          />
                          <span
                            className={
                              chosen === OTHER_OPTION_VALUE ? "font-semibold" : ""
                            }
                          >
                            Lainnya (ketik jawaban sendiri)
                          </span>
                        </label>
                        {chosen === OTHER_OPTION_VALUE ? (
                          <input
                            type="text"
                            maxLength={240}
                            placeholder="Ketik jawaban Anda di sini..."
                            value={surveyCustom[q.id]}
                            onChange={(e) => {
                              setSurveyCustom((prev) => ({
                                ...prev,
                                [q.id]: e.target.value,
                              }));
                              if (error) setError(null);
                            }}
                            className="mt-2.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
                          />
                        ) : null}
                      </div>
                    </div>
                  </fieldset>
                );
              })}
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-xl bg-status-danger-bg px-4 py-3 text-sm font-medium text-status-danger"
              >
                {error}
              </p>
            ) : null}

            <div className="flex flex-col-reverse justify-between gap-3 border-t border-whisper-border pt-5 sm:flex-row sm:items-center">
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#dcdfe4] bg-pure-white px-6 py-2.5 text-[15px] font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster disabled:opacity-60"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Kembali ke Data Diri</span>
              </button>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-7 py-2.5 text-[15px] font-bold text-pure-white transition-colors hover:bg-tangerine-deep disabled:opacity-70"
              >
                <span>
                  {isPending
                    ? "Menyimpan data..."
                    : "Simpan & Lanjutkan"}
                </span>
                {!isPending ? (
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                ) : null}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
