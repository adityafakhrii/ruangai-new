-- Add onboarding profile fields and AI usage survey to public.profiles
alter table public.profiles
  add column if not exists city text,
  add column if not exists referral_source text,
  add column if not exists ai_survey jsonb,
  add column if not exists onboarding_completed boolean not null default false;
