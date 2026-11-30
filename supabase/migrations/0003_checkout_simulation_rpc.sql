-- RuangAI by CODEPOLITAN — Milestone 3 Atomic Checkout & Voucher RPCs

-- 1. Upgrade reserve_event_seat to support voucher code discount validation atomically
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
  v_voucher public.vouchers%rowtype;
  v_existing_reg uuid;
  v_existing_order uuid;
  v_expired_count integer;
  v_discount integer := 0;
  v_clean_voucher text := nullif(upper(trim(coalesce(p_voucher_code, ''))), '');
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

  -- Optional voucher validation & atomic counter check
  if v_clean_voucher is not null and v_tier.price > 0 then
    select * into v_voucher
    from public.vouchers
    where upper(code) = v_clean_voucher
      and is_active = true
      and (event_id is null or event_id = p_event_id)
      and (valid_until is null or valid_until > now())
    for update;

    if not found then
      raise exception 'Kode voucher tidak ditemukan atau sudah tidak berlaku.';
    end if;

    if v_voucher.max_uses is not null and v_voucher.used_count >= v_voucher.max_uses then
      raise exception 'Kuota pemakaian kode voucher sudah habis.';
    end if;

    if v_voucher.discount_type = 'percent' then
      v_discount := least(v_tier.price, floor((v_tier.price::numeric * v_voucher.discount_value) / 100)::integer);
    else
      v_discount := least(v_tier.price, v_voucher.discount_value);
    end if;

    update public.vouchers
    set used_count = used_count + 1
    where id = v_voucher.id;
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
    v_tier.price, v_discount, v_total, v_clean_voucher,
    case when v_total = 0 then 'free' else 'simulated' end,
    case when v_total = 0 then 'free' else p_payment_method end,
    case when v_total = 0 then 'paid' else 'pending' end,
    now() + interval '15 minutes',
    case when v_total = 0 then now() else null end
  )
  returning id into v_order_id;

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

-- 2. Atomic, idempotent order settlement RPC (used by SimulatedPaymentProvider MVP & Phase 2 webhooks)
create or replace function public.process_order_outcome(
  p_order_id uuid,
  p_user_id uuid,
  p_outcome text,
  p_payment_method text default null,
  p_provider_reference text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_ticket text;
  v_reg_id uuid;
begin
  if p_outcome not in ('paid', 'failed', 'expired') then
    raise exception 'Status pembayaran tidak valid.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id and user_id = p_user_id
  for update;

  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;

  -- Idempotency: already paid returns existing registration
  if v_order.status = 'paid' then
    select id into v_reg_id from public.registrations where order_id = v_order.id;
    return jsonb_build_object(
      'status', 'paid',
      'order_id', v_order.id,
      'registration_id', v_reg_id
    );
  end if;

  if v_order.status <> 'pending' then
    return jsonb_build_object(
      'status', v_order.status,
      'order_id', v_order.id
    );
  end if;

  -- Enforce expiry before confirming payment
  if p_outcome = 'paid' and now() > v_order.expires_at then
    p_outcome := 'expired';
  end if;

  if p_outcome = 'paid' then
    update public.orders
    set
      status = 'paid',
      payment_method = coalesce(p_payment_method, payment_method),
      provider_reference = coalesce(p_provider_reference, provider_reference),
      paid_at = now(),
      updated_at = now()
    where id = v_order.id;

    v_ticket := 'RAI-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    insert into public.registrations (ticket_code, user_id, event_id, tier_id, order_id, status)
    values (v_ticket, v_order.user_id, v_order.event_id, v_order.tier_id, v_order.id, 'confirmed')
    on conflict (order_id) do update set status = 'confirmed'
    returning id into v_reg_id;

    insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
    values (
      v_order.user_id,
      'order.paid',
      'order',
      v_order.id::text,
      jsonb_build_object('provider', v_order.payment_provider, 'total_amount', v_order.total_amount)
    );

    return jsonb_build_object(
      'status', 'paid',
      'order_id', v_order.id,
      'registration_id', v_reg_id,
      'ticket_code', v_ticket
    );
  end if;

  -- Failed or expired: release reserved seat
  update public.orders
  set
    status = p_outcome,
    payment_method = coalesce(p_payment_method, payment_method),
    provider_reference = coalesce(p_provider_reference, provider_reference),
    updated_at = now()
  where id = v_order.id;

  update public.event_tiers
  set seats_reserved = greatest(0, seats_reserved - 1)
  where id = v_order.tier_id;

  return jsonb_build_object(
    'status', p_outcome,
    'order_id', v_order.id
  );
end;
$$;

-- 3. Apply voucher to an existing pending order atomically
create or replace function public.apply_voucher_to_order(
  p_order_id uuid,
  p_user_id uuid,
  p_voucher_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_voucher public.vouchers%rowtype;
  v_clean text := upper(trim(coalesce(p_voucher_code, '')));
  v_discount integer := 0;
  v_total integer;
begin
  if v_clean = '' then
    raise exception 'Masukkan kode voucher terlebih dahulu.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id and user_id = p_user_id
  for update;

  if not found or v_order.status <> 'pending' then
    raise exception 'Pesanan tidak dapat diperbarui.';
  end if;

  if now() > v_order.expires_at then
    raise exception 'Batas waktu pesanan sudah berakhir.';
  end if;

  select * into v_voucher
  from public.vouchers
  where upper(code) = v_clean
    and is_active = true
    and (event_id is null or event_id = v_order.event_id)
    and (valid_until is null or valid_until > now())
  for update;

  if not found then
    raise exception 'Kode voucher tidak valid atau sudah kedaluwarsa.';
  end if;

  if v_voucher.max_uses is not null and v_voucher.used_count >= v_voucher.max_uses then
    raise exception 'Kuota kode voucher sudah habis.';
  end if;

  if v_voucher.discount_type = 'percent' then
    v_discount := least(v_order.unit_price, floor((v_order.unit_price::numeric * v_voucher.discount_value) / 100)::integer);
  else
    v_discount := least(v_order.unit_price, v_voucher.discount_value);
  end if;

  v_total := greatest(0, v_order.unit_price - v_discount);

  update public.orders
  set
    voucher_code = v_clean,
    discount_amount = v_discount,
    total_amount = v_total,
    updated_at = now()
  where id = v_order.id;

  return jsonb_build_object(
    'voucher_code', v_clean,
    'discount_amount', v_discount,
    'total_amount', v_total
  );
end;
$$;

-- Seed a sample demo voucher for testing
insert into public.vouchers (code, event_id, discount_type, discount_value, max_uses, is_active)
values
  ('RUANGAI20', null, 'percent', 20, 500, true),
  ('HEMAT25K', null, 'fixed', 25000, 500, true)
on conflict (code) do nothing;
