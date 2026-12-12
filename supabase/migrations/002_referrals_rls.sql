-- Referral ledger, payments, storage, and row level security.
-- Apply after 001_init.sql in the Supabase SQL editor (or `supabase db push`).
-- The Next.js server uses the service role, which bypasses RLS.
-- Policies below are for the anon and authenticated keys.

alter table public.users add column if not exists referral_code text not null default '';
alter table public.users add column if not exists referred_by_user_id text not null default '';
alter table public.users add column if not exists attributed_at timestamptz;
alter table public.users add column if not exists upi_id text not null default '';

alter table public.weddings add column if not exists referral_code text not null default '';
alter table public.weddings add column if not exists amount_paise integer not null default 0;
alter table public.weddings add column if not exists discount_paise integer not null default 0;
alter table public.weddings add column if not exists paid_at timestamptz;
alter table public.weddings add column if not exists refunded boolean not null default false;

alter table public.weddings drop constraint if exists weddings_template_id_check;
alter table public.weddings add constraint weddings_template_id_check check (
  template_id in (
    'royal-temple',
    'peacock-garden',
    'rajasthani-palace',
    'kerala-temple',
    'minimal-floral',
    'anand-karaj',
    'lotus-pond',
    'mughal-marble'
  )
);

create unique index if not exists users_referral_code_uidx
  on public.users (referral_code)
  where referral_code <> '';

create table if not exists public.referral_clicks (
  id text primary key,
  code text not null,
  path text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists referral_clicks_code_idx on public.referral_clicks (code);

create table if not exists public.commissions (
  id text primary key,
  referrer_user_id text not null references public.users (id) on delete cascade,
  referred_user_id text not null references public.users (id) on delete cascade,
  wedding_id text not null references public.weddings (id) on delete cascade,
  payment_id text not null default '',
  amount_paise integer not null,
  phase integer not null check (phase in (1, 2)),
  status text not null check (status in ('pending', 'approved', 'paid', 'reversed')),
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  paid_at timestamptz,
  payout_id text not null default '',
  reversal_reason text not null default ''
);
create index if not exists commissions_referrer_idx on public.commissions (referrer_user_id);
create unique index if not exists commissions_one_live_wedding
  on public.commissions (wedding_id)
  where status <> 'reversed';

create table if not exists public.payouts (
  id text primary key,
  user_id text not null references public.users (id) on delete cascade,
  upi_id text not null,
  amount_paise integer not null,
  status text not null check (status in ('requested', 'approved', 'paid', 'rejected')),
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create table if not exists public.payments (
  id text primary key,
  wedding_id text not null references public.weddings (id) on delete cascade,
  provider text not null check (provider in ('razorpay', 'upi', 'manual', 'test')),
  payment_id text not null unique,
  order_id text not null default '',
  amount_paise integer not null default 0,
  status text not null check (status in ('captured', 'refunded', 'duplicate')),
  created_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.app_settings (key, value)
values (
  'referral',
  jsonb_build_object(
    'phase1AmountPaise', 29900,
    'phase2AmountPaise', 49900,
    'phase1SaleLimit', 10,
    'forcedPhase', null,
    'refundWindowDays', 7,
    'attributionDays', 30,
    'discountEnabled', false,
    'discountPaise', 0,
    'sitePricePaise', 149900
  )
)
on conflict (key) do nothing;

create table if not exists public.rate_limits (
  key text primary key,
  count integer not null,
  reset_at timestamptz not null
);

alter table public.users enable row level security;
alter table public.weddings enable row level security;
alter table public.rsvps enable row level security;
alter table public.magic_links enable row level security;
alter table public.referral_clicks enable row level security;
alter table public.commissions enable row level security;
alter table public.payouts enable row level security;
alter table public.payments enable row level security;
alter table public.app_settings enable row level security;
alter table public.rate_limits enable row level security;

-- magic_links, payments, settings, and rate_limits stay service-role only (no policies).

drop policy if exists users_select_own on public.users;
create policy users_select_own on public.users
  for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

drop policy if exists weddings_owner_all on public.weddings;
create policy weddings_owner_all on public.weddings
  for all to authenticated
  using (
    user_id in (
      select id from public.users
      where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
  with check (
    user_id in (
      select id from public.users
      where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

drop policy if exists weddings_public_read on public.weddings;
create policy weddings_public_read on public.weddings
  for select to anon, authenticated
  using (published = true and payment_status = 'paid' and refunded = false);

drop policy if exists rsvps_insert_published on public.rsvps;
create policy rsvps_insert_published on public.rsvps
  for insert to anon, authenticated
  with check (
    exists (
      select 1 from public.weddings w
      where w.id = wedding_id and w.published = true and w.refunded = false
    )
  );

drop policy if exists rsvps_owner_select on public.rsvps;
create policy rsvps_owner_select on public.rsvps
  for select to authenticated
  using (
    wedding_id in (
      select w.id from public.weddings w
      join public.users u on u.id = w.user_id
      where lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

drop policy if exists commissions_select_own on public.commissions;
create policy commissions_select_own on public.commissions
  for select to authenticated
  using (
    referrer_user_id in (
      select id from public.users
      where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

drop policy if exists payouts_select_own on public.payouts;
create policy payouts_select_own on public.payouts
  for select to authenticated
  using (
    user_id in (
      select id from public.users
      where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

insert into storage.buckets (id, name, public, file_size_limit)
values ('wedding-media', 'wedding-media', true, 12582912)
on conflict (id) do nothing;

drop policy if exists wedding_media_public_read on storage.objects;
create policy wedding_media_public_read on storage.objects
  for select to public
  using (bucket_id = 'wedding-media');
