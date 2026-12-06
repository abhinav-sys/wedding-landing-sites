-- Kalash schema (Supabase / Postgres)
-- Local development uses .data/db.json via src/lib/store.ts.
-- Apply this migration when wiring Supabase in production.

create extension if not exists "pgcrypto";

-- users
create table if not exists public.users (
  id text primary key,
  email text not null unique,
  name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- weddings
create table if not exists public.weddings (
  id text primary key,
  user_id text not null references public.users (id) on delete cascade,
  slug text not null unique,
  template_id text not null check (
    template_id in (
      'royal-temple',
      'peacock-garden',
      'rajasthani-palace',
      'kerala-temple',
      'minimal-floral',
      'anand-karaj'
    )
  ),
  data jsonb not null default '{}'::jsonb,
  payment_status text not null default 'unpaid'
    check (payment_status in ('draft', 'unpaid', 'upi_pending', 'paid')),
  published boolean not null default false,
  plan text not null default 'standard' check (plan in ('standard', 'premium')),
  utr text not null default '',
  razorpay_order_id text not null default '',
  razorpay_payment_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists weddings_user_id_idx on public.weddings (user_id);
create index if not exists weddings_published_idx on public.weddings (published);

-- rsvps
create table if not exists public.rsvps (
  id text primary key,
  wedding_id text not null references public.weddings (id) on delete cascade,
  name text not null,
  guests integer not null check (guests >= 1 and guests <= 50),
  phone text not null default '',
  message text not null default '',
  attending boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists rsvps_wedding_id_idx on public.rsvps (wedding_id);

-- magic links (short-lived auth tokens)
create table if not exists public.magic_links (
  token text primary key,
  email text not null,
  expires_at timestamptz not null
);

create index if not exists magic_links_email_idx on public.magic_links (email);

-- ---------------------------------------------------------------------------
-- RLS notes
-- ---------------------------------------------------------------------------
-- Enable RLS in production and scope policies carefully:
--
-- alter table public.users enable row level security;
-- alter table public.weddings enable row level security;
-- alter table public.rsvps enable row level security;
-- alter table public.magic_links enable row level security;
--
-- Suggested policy intent:
-- 1) users: a user can select/update their own row (auth.uid() / email claim).
-- 2) weddings: owners CRUD their rows; public can SELECT published=true rows
--    (or serve published sites via service role / edge function).
-- 3) rsvps: anyone can INSERT for a published wedding; owners can SELECT;
--    admins full access.
-- 4) magic_links: service-role only — never expose to anon/authenticated clients.
-- 5) Admins (role = 'admin') bypass via a security definer helper or service role.
--
-- Prefer the Next.js API routes + service role for writes that cross trust
-- boundaries (payments, publish, magic-link consume).
