-- Guests + analytics events for personal invite links and funnel metrics.
-- Apply after 004_shagun_photos.sql.
-- Writes are service-role only (no anon/authenticated insert/update/delete policies).

alter table public.rsvps
  add column if not exists edit_token_hash text not null default '';

alter table public.weddings
  add column if not exists previous_slugs jsonb not null default '[]'::jsonb;

create table if not exists public.guests (
  id text primary key,
  wedding_id text not null references public.weddings (id) on delete cascade,
  name text not null,
  phone text not null default '',
  guest_group text not null default '',
  max_guests integer not null default 10 check (max_guests >= 1 and max_guests <= 50),
  language text check (language is null or language in ('en', 'hi')),
  token text not null unique,
  opened_at timestamptz,
  first_rsvp_id text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists guests_wedding_created_idx
  on public.guests (wedding_id, created_at desc);

create table if not exists public.analytics_events (
  id text primary key,
  wedding_id text not null references public.weddings (id) on delete cascade,
  event_type text not null check (
    event_type in (
      'view',
      'open',
      'rsvp',
      'share',
      'music_on',
      'calendar',
      'map',
      'gallery',
      'shagun'
    )
  ),
  guest_id text not null default '',
  session_id text not null,
  device text not null check (device in ('m', 'd', 't')),
  ref text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_wedding_created_idx
  on public.analytics_events (wedding_id, created_at desc);

alter table public.guests enable row level security;
alter table public.analytics_events enable row level security;

-- No public write policies: service role bypasses RLS for guest import + analytics.
drop policy if exists guests_owner_read on public.guests;
create policy guests_owner_read on public.guests
  for select to authenticated
  using (
    wedding_id in (
      select w.id from public.weddings w
      join public.users u on u.id = w.user_id
      where lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

drop policy if exists analytics_owner_read on public.analytics_events;
create policy analytics_owner_read on public.analytics_events
  for select to authenticated
  using (
    wedding_id in (
      select w.id from public.weddings w
      join public.users u on u.id = w.user_id
      where lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );
