"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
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

type WizardStep = 1 | 2 | 3 | 4;

export function OnboardingWizard({
  initialProfile,
  contextLabel = "Biar kami makin kenal dan bisa menyiapkan materi belajar yang paling pas untuk Anda.",
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<WizardStep>(1);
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

  const displayName =
    initialProfile.certificate_name || initialProfile.full_name || "Teman Belajar";

  const activeQuestion =
    step >= 2 ? AI_SURVEY_QUESTIONS[step - 2] : undefined;

  const progressPercent = step * 25;
  const progressCopy =
    step === 1
      ? "Kenalan singkat dulu ya"
      : activeQuestion?.progressText ?? "";

  function handleNextFromProfile(e: React.FormEvent<HTMLFormElement>) {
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
      setError("Pilih atau ketik profesi atau pekerjaan Anda.");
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

  function handleQuestionNext(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending || !activeQuestion) return;
    setError(null);

    const currentAnswer = resolveSurveyAnswer(activeQuestion.id);
    if (!currentAnswer) {
      setError("Pilih salah satu jawaban atau ketik jawaban Anda sendiri ya.");
      return;
    }

    if (step < 4) {
      setStep((step + 1) as WizardStep);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const frequency = resolveSurveyAnswer("frequency");
    const goal = resolveSurveyAnswer("goal");
    const priority_topic = resolveSurveyAnswer("priority_topic");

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
    <div className="mx-auto max-w-[680px] py-4 sm:py-8">
      <div className="rounded-[24px] border border-[#e3e0d8] bg-pure-white p-6 shadow-[0_18px_50px_rgba(34,44,52,0.08)] sm:p-9">
        {/* Friendly Greeting + Progress Bar */}
        <div className="border-b border-whisper-border pb-5">
          <p className="text-base font-bold text-cerulean-deep">
            Halo, {displayName}!
          </p>

          <div className="mt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-semibold text-charcoal-ink">
                {progressCopy}
              </span>
              <span className="font-semibold tabular-nums text-slate-body">
                Langkah {step} dari 4
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progres pengisian langkah ${step} dari 4`}
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-soft-mist"
            >
              <div
                className="h-full rounded-full bg-vibrant-tangerine transition-[width] duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleNextFromProfile} className="mt-6 space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.02em] text-charcoal-ink sm:text-[26px]">
                Yuk, kenalan dulu sebentar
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
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] tabular-nums text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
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
                    className="mt-2.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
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
                    className="mt-2.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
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
                  className="mt-2.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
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
                <span>Lanjut</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : activeQuestion ? (
          <form onSubmit={handleQuestionNext} className="mt-6 space-y-6">
            <div>
              <h1
                id={`survey-q-${activeQuestion.id}`}
                className="break-words text-xl font-bold leading-snug tracking-[-0.015em] text-charcoal-ink sm:text-[24px]"
              >
                {activeQuestion.question}
              </h1>
              <p className="mt-1.5 text-sm text-slate-body">
                Pilih satu jawaban yang paling menggambarkan Anda.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-labelledby={`survey-q-${activeQuestion.id}`}
              className="space-y-3"
            >
              {activeQuestion.options.map((opt) => {
                const checked = surveyChoice[activeQuestion.id] === opt;
                return (
                  <label
                    key={opt}
                    className={`flex min-h-13 cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-[15px] leading-snug transition-colors sm:px-5 sm:text-base ${
                      checked
                        ? "border-2 border-cerulean-deep bg-[#eef7fb] font-semibold text-charcoal-ink"
                        : "border-[#e3e0d8] bg-pure-white text-charcoal-ink hover:border-cerulean-sky hover:bg-warm-alabaster/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`survey-${activeQuestion.id}`}
                      value={opt}
                      checked={checked}
                      onChange={() => {
                        setSurveyChoice((prev) => ({
                          ...prev,
                          [activeQuestion.id]: opt,
                        }));
                        if (error) setError(null);
                      }}
                      className="h-4 w-4 shrink-0 accent-cerulean-deep"
                    />
                    <span className="min-w-0 break-words">{opt}</span>
                  </label>
                );
              })}

              {/* 3rd Option: Other (free text input) */}
              <div
                className={`rounded-2xl border px-4 py-3.5 transition-colors sm:px-5 ${
                  surveyChoice[activeQuestion.id] === OTHER_OPTION_VALUE
                    ? "border-2 border-cerulean-deep bg-[#eef7fb]"
                    : "border-[#e3e0d8] bg-pure-white hover:border-cerulean-sky hover:bg-warm-alabaster/40"
                }`}
              >
                <label className="flex cursor-pointer items-center gap-3.5 text-[15px] leading-snug text-charcoal-ink sm:text-base">
                  <input
                    type="radio"
                    name={`survey-${activeQuestion.id}`}
                    value={OTHER_OPTION_VALUE}
                    checked={
                      surveyChoice[activeQuestion.id] === OTHER_OPTION_VALUE
                    }
                    onChange={() => {
                      setSurveyChoice((prev) => ({
                        ...prev,
                        [activeQuestion.id]: OTHER_OPTION_VALUE,
                      }));
                      if (error) setError(null);
                    }}
                    className="h-4 w-4 shrink-0 accent-cerulean-deep"
                  />
                  <span
                    className={
                      surveyChoice[activeQuestion.id] === OTHER_OPTION_VALUE
                        ? "font-semibold"
                        : ""
                    }
                  >
                    Lainnya (ketik jawaban sendiri)
                  </span>
                </label>

                {surveyChoice[activeQuestion.id] === OTHER_OPTION_VALUE ? (
                  <input
                    type="text"
                    maxLength={240}
                    autoFocus
                    placeholder="Ketik jawaban singkat Anda di sini..."
                    value={surveyCustom[activeQuestion.id]}
                    onChange={(e) => {
                      setSurveyCustom((prev) => ({
                        ...prev,
                        [activeQuestion.id]: e.target.value,
                      }));
                      if (error) setError(null);
                    }}
                    className="mt-3 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-[15px] text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
                  />
                ) : null}
              </div>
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
                  setStep((step - 1) as WizardStep);
                }}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#dcdfe4] bg-pure-white px-6 py-2.5 text-[15px] font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster disabled:opacity-60"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Sebelumnya</span>
              </button>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-7 py-2.5 text-[15px] font-bold text-pure-white transition-colors hover:bg-tangerine-deep disabled:opacity-70"
              >
                <span>
                  {isPending
                    ? "Menyimpan..."
                    : step === 4
                      ? "Selesai & Masuk"
                      : "Lanjut"}
                </span>
                {!isPending ? (
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                ) : null}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
