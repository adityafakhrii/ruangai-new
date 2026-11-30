-- RuangAI by CODEPOLITAN — Initial Schema Migration (MVP Phase 1)
-- Target: Supabase PostgreSQL

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. Profiles (1:1 with auth.users, auto-provisioned on Google OAuth sign-in)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null,
  certificate_name text not null,
  avatar_url text,
  whatsapp_number text,
  occupation text,
  organization text,
  role text not null default 'participant' check (role in ('participant', 'admin', 'super_admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Events (Online & Offline)
-- ---------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  description text not null,
  category text not null check (category in ('webinar', 'bootcamp', 'ai_update', 'workshop')),
  format text not null check (format in ('online', 'offline')),
  status text not null default 'draft' check (status in ('draft', 'published', 'completed', 'archived')),
  banner_url text,
  start_at timestamptz not null,
  end_at timestamptz not null,
  registration_closes_at timestamptz,
  learning_points jsonb not null default '[]'::jsonb,
  speaker_name text,
  speaker_role text,
  speaker_avatar_url text,
  -- Online-specific fields (never exposed publicly until registration confirmed)
  meeting_platform text,
  meeting_url text,
  meeting_passcode text,
  -- Offline-specific fields
  venue_name text,
  venue_city text,
  venue_address text,
  maps_url text,
  -- Certificate metadata
  certificate_signer_name text not null default 'Tim RuangAI by CODEPOLITAN',
  certificate_signer_role text not null default 'Program Director',
  completed_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_time_order check (end_at > start_at)
);

create index if not exists idx_events_status_start on public.events (status, start_at);
create index if not exists idx_events_format_category on public.events (format, category);

-- ---------------------------------------------------------------------------
-- 3. Event Ticket Tiers / Packages
-- ---------------------------------------------------------------------------
create table if not exists public.event_tiers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null,
  price integer not null check (price >= 0),
  quota integer not null check (quota > 0),
  seats_reserved integer not null default 0 check (seats_reserved >= 0),
  benefits jsonb not null default '[]'::jsonb,
  includes_materials boolean not null default true,
  includes_recording boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_event_tiers_event on public.event_tiers (event_id, sort_order);

-- ---------------------------------------------------------------------------
-- 4. Vouchers (Optional promo codes)
-- ---------------------------------------------------------------------------
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  event_id uuid references public.events (id) on delete cascade,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  max_uses integer,
  used_count integer not null default 0 check (used_count >= 0),
  valid_until timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 5. Orders (Payment Simulation MVP + Phase 2 Gateway Adapter Ready)
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete restrict,
  tier_id uuid not null references public.event_tiers (id) on delete restrict,
  unit_price integer not null check (unit_price >= 0),
  discount_amount integer not null default 0 check (discount_amount >= 0),
  total_amount integer not null check (total_amount >= 0),
  voucher_code text,
  payment_provider text not null default 'simulated',
  payment_method text,
  provider_reference text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'expired', 'refunded')),
  expires_at timestamptz not null,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders (user_id, created_at desc);
create index if not exists idx_orders_event_status on public.orders (event_id, status);
create index if not exists idx_orders_pending_expiry on public.orders (status, expires_at) where status = 'pending';

-- ---------------------------------------------------------------------------
-- 6. Registrations (Confirmed Participant Tickets)
-- ---------------------------------------------------------------------------
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete restrict,
  tier_id uuid not null references public.event_tiers (id) on delete restrict,
  order_id uuid not null unique references public.orders (id) on delete restrict,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_registrations_unique_active
  on public.registrations (user_id, event_id)
  where status = 'confirmed';

create index if not exists idx_registrations_event on public.registrations (event_id, status);

-- ---------------------------------------------------------------------------
-- 7. Protected Event Materials (PDF files stored in private bucket)
-- ---------------------------------------------------------------------------
create table if not exists public.event_materials (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null,
  description text,
  storage_path text not null,
  file_size_bytes bigint,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_event_materials_event on public.event_materials (event_id, sort_order);

-- ---------------------------------------------------------------------------
-- 8. Event Recordings (Embed links: YouTube, Bunny Stream, Vimeo)
-- ---------------------------------------------------------------------------
create table if not exists public.event_recordings (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null,
  provider text not null check (provider in ('youtube', 'bunny', 'vimeo')),
  raw_url text not null,
  embed_url text not null,
  duration_label text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_event_recordings_event on public.event_recordings (event_id, sort_order);

-- ---------------------------------------------------------------------------
-- 9. Participation Certificates (Auto-unlocked on event completion)
-- ---------------------------------------------------------------------------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique,
  registration_id uuid not null unique references public.registrations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete restrict,
  recipient_name text not null,
  issued_at timestamptz not null default now()
);

create index if not exists idx_certificates_user on public.certificates (user_id, issued_at desc);

-- ---------------------------------------------------------------------------
-- 10. Audit Logs
-- ---------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helper Triggers: updated_at & Auto-Profile Creation on Google OAuth Signup
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
begin
  display_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(new.email, '@', 1)
  );

  insert into public.profiles (id, email, full_name, certificate_name, avatar_url, role)
  values (
    new.id,
    new.email,
    display_name,
    display_name,
    new.raw_user_meta_data ->> 'avatar_url',
    'participant'
  )
  on conflict (id) do update
    set email = excluded.email,
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Atomic RPC: Reserve Seat & Create Order (Prevents Overselling)
-- ---------------------------------------------------------------------------
create or replace function public.reserve_event_seat(
  p_user_id uuid,
  p_event_id uuid,
  p_tier_id uuid,
  p_payment_method text default 'qris',
  p_voucher_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event public.events%rowtype;
  v_tier public.event_tiers%rowtype;
  v_existing_reg uuid;
  v_existing_order uuid;
  v_expired_count integer;
  v_discount integer := 0;
  v_total integer;
  v_order_id uuid;
  v_invoice text;
  v_ticket text;
  v_reg_id uuid;
begin
  select * into v_event from public.events where id = p_event_id;
  if not found or v_event.status <> 'published' then
    raise exception 'Event tidak tersedia untuk pendaftaran.';
  end if;

  if v_event.registration_closes_at is not null and now() > v_event.registration_closes_at then
    raise exception 'Pendaftaran event sudah ditutup.';
  end if;

  -- Check duplicate confirmed registration
  select id into v_existing_reg
  from public.registrations
  where user_id = p_user_id and event_id = p_event_id and status = 'confirmed';
  if found then
    return jsonb_build_object('status', 'already_registered', 'registration_id', v_existing_reg);
  end if;

  -- Check unexpired pending order for same event
  select id into v_existing_order
  from public.orders
  where user_id = p_user_id and event_id = p_event_id and status = 'pending' and expires_at > now()
  order by created_at desc
  limit 1;
  if found then
    return jsonb_build_object('status', 'existing_pending_order', 'order_id', v_existing_order);
  end if;

  -- Lock tier row to serialize concurrent reservations
  select * into v_tier
  from public.event_tiers
  where id = p_tier_id and event_id = p_event_id
  for update;

  if not found then
    raise exception 'Paket tiket tidak ditemukan.';
  end if;

  -- Release expired pending orders for this tier
  with expired as (
    update public.orders
    set status = 'expired', updated_at = now()
    where tier_id = p_tier_id and status = 'pending' and expires_at <= now()
    returning id
  )
  select count(*) into v_expired_count from expired;

  if v_expired_count > 0 then
    update public.event_tiers
    set seats_reserved = greatest(0, seats_reserved - v_expired_count)
    where id = p_tier_id;
    v_tier.seats_reserved := greatest(0, v_tier.seats_reserved - v_expired_count);
  end if;

  if v_tier.seats_reserved >= v_tier.quota then
    raise exception 'Kuota untuk paket ini sudah penuh.';
  end if;

  v_total := greatest(0, v_tier.price - v_discount);
  v_invoice := 'INV-RAI-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  update public.event_tiers
  set seats_reserved = seats_reserved + 1
  where id = p_tier_id;

  insert into public.orders (
    invoice_number, user_id, event_id, tier_id,
    unit_price, discount_amount, total_amount, voucher_code,
    payment_provider, payment_method, status, expires_at, paid_at
  )
  values (
    v_invoice, p_user_id, p_event_id, p_tier_id,
    v_tier.price, v_discount, v_total, p_voucher_code,
    case when v_total = 0 then 'free' else 'simulated' end,
    case when v_total = 0 then 'free' else p_payment_method end,
    case when v_total = 0 then 'paid' else 'pending' end,
    now() + interval '15 minutes',
    case when v_total = 0 then now() else null end
  )
  returning id into v_order_id;

  -- Instant confirmation for free events
  if v_total = 0 then
    v_ticket := 'RAI-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    insert into public.registrations (ticket_code, user_id, event_id, tier_id, order_id, status)
    values (v_ticket, p_user_id, p_event_id, p_tier_id, v_order_id, 'confirmed')
    returning id into v_reg_id;

    return jsonb_build_object(
      'status', 'confirmed_free',
      'order_id', v_order_id,
      'registration_id', v_reg_id
    );
  end if;

  return jsonb_build_object(
    'status', 'pending_payment',
    'order_id', v_order_id
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- RPC: Complete Event & Issue Participation Certificates for All Confirmed Users
-- ---------------------------------------------------------------------------
create or replace function public.complete_event_and_issue_certificates(p_event_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_issued integer := 0;
begin
  update public.events
  set status = 'completed', completed_at = coalesce(completed_at, now()), updated_at = now()
  where id = p_event_id;

  with inserted as (
    insert into public.certificates (certificate_code, registration_id, user_id, event_id, recipient_name)
    select
      'CERT-RAI-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
      r.id,
      r.user_id,
      r.event_id,
      p.certificate_name
    from public.registrations r
    join public.profiles p on p.id = r.user_id
    where r.event_id = p_event_id and r.status = 'confirmed'
    on conflict (registration_id) do nothing
    returning id
  )
  select count(*) into v_issued from inserted;

  return v_issued;
end;
$$;
