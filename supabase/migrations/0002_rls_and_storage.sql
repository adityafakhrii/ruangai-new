-- RuangAI by CODEPOLITAN — Row Level Security & Storage Policies

-- Helper function to check admin privileges without recursive RLS overhead
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'super_admin')
  );
$$;

-- Enable RLS across all application tables
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_tiers enable row level security;
alter table public.vouchers enable row level security;
alter table public.orders enable row level security;
alter table public.registrations enable row level security;
alter table public.event_materials enable row level security;
alter table public.event_recordings enable row level security;
alter table public.certificates enable row level security;
alter table public.audit_logs enable row level security;

-- PROFILES
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own safe profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
  );

create policy "Super admins can manage profiles"
  on public.profiles for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'super_admin'
    )
  );

-- EVENTS (Public view of published/completed; meeting links fetched via server check)
create policy "Public can read published and completed events"
  on public.events for select
  using (status in ('published', 'completed') or public.is_admin());

create policy "Admins can manage events"
  on public.events for all
  using (public.is_admin())
  with check (public.is_admin());

-- EVENT TIERS
create policy "Public can read tiers of visible events"
  on public.event_tiers for select
  using (
    exists (
      select 1 from public.events e
      where e.id = event_tiers.event_id
        and (e.status in ('published', 'completed') or public.is_admin())
    )
  );

create policy "Admins can manage event tiers"
  on public.event_tiers for all
  using (public.is_admin())
  with check (public.is_admin());

-- VOUCHERS
create policy "Admins can manage vouchers"
  on public.vouchers for all
  using (public.is_admin())
  with check (public.is_admin());

-- ORDERS
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

-- REGISTRATIONS
create policy "Users can view own registrations"
  on public.registrations for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Admins can update registrations"
  on public.registrations for update
  using (public.is_admin())
  with check (public.is_admin());

-- EVENT MATERIALS (Strictly confirmed participants or admins)
create policy "Confirmed participants and admins can view materials"
  on public.event_materials for select
  using (
    public.is_admin()
    or exists (
      select 1
      from public.registrations r
      join public.event_tiers t on t.id = r.tier_id
      where r.event_id = event_materials.event_id
        and r.user_id = auth.uid()
        and r.status = 'confirmed'
        and t.includes_materials = true
    )
  );

create policy "Admins can manage materials"
  on public.event_materials for all
  using (public.is_admin())
  with check (public.is_admin());

-- EVENT RECORDINGS (Strictly confirmed participants with entitlement or admins)
create policy "Confirmed participants and admins can view recordings"
  on public.event_recordings for select
  using (
    public.is_admin()
    or exists (
      select 1
      from public.registrations r
      join public.event_tiers t on t.id = r.tier_id
      where r.event_id = event_recordings.event_id
        and r.user_id = auth.uid()
        and r.status = 'confirmed'
        and t.includes_recording = true
    )
  );

create policy "Admins can manage recordings"
  on public.event_recordings for all
  using (public.is_admin())
  with check (public.is_admin());

-- CERTIFICATES (Public verification by certificate_code + owner read)
create policy "Anyone can verify certificates"
  on public.certificates for select
  using (true);

create policy "Admins can manage certificates"
  on public.certificates for all
  using (public.is_admin())
  with check (public.is_admin());

-- AUDIT LOGS
create policy "Admins can read audit logs"
  on public.audit_logs for select
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage Buckets: Public Event Assets + Private Event Materials
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('event-assets', 'event-assets', true),
  ('event-materials', 'event-materials', false)
on conflict (id) do nothing;

create policy "Public read access for event-assets"
  on storage.objects for select
  using (bucket_id = 'event-assets');

create policy "Admin write access for event-assets"
  on storage.objects for all
  using (bucket_id = 'event-assets' and public.is_admin())
  with check (bucket_id = 'event-assets' and public.is_admin());

create policy "Admin manage private event-materials"
  on storage.objects for all
  using (bucket_id = 'event-materials' and public.is_admin())
  with check (bucket_id = 'event-materials' and public.is_admin());
