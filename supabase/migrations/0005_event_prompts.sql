-- Add event prompts list to public.events for participant copy-paste tab
alter table public.events
  add column if not exists prompts jsonb not null default '[]'::jsonb;
