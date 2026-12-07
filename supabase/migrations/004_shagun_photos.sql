-- Shagun blessings and the guest photo wall.
-- Apply after 003_rsvp_functions.sql.
-- Guest files go in the existing public bucket wedding-media
-- under guests/<weddingId>/<random>. The API (service role) writes them.
-- The public site only lists rows with status = approved.

create table if not exists public.blessings (
  id text primary key,
  wedding_id text not null references public.weddings (id) on delete cascade,
  name text not null,
  message text not null,
  sent_shagun boolean not null default false,
  amount_note text not null default '',
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists blessings_wedding_idx on public.blessings (wedding_id, created_at desc);

create table if not exists public.guest_photos (
  id text primary key,
  wedding_id text not null references public.weddings (id) on delete cascade,
  url text not null,
  guest_name text not null,
  caption text not null default '',
  width integer not null default 1200,
  height integer not null default 900,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists guest_photos_wedding_idx on public.guest_photos (wedding_id, status);

alter table public.blessings enable row level security;
alter table public.guest_photos enable row level security;

drop policy if exists blessings_public_read on public.blessings;
create policy blessings_public_read on public.blessings
  for select to anon, authenticated
  using (hidden = false);

drop policy if exists blessings_owner_all on public.blessings;
create policy blessings_owner_all on public.blessings
  for all to authenticated
  using (
    wedding_id in (
      select w.id from public.weddings w
      join public.users u on u.id = w.user_id
      where lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
  with check (
    wedding_id in (
      select w.id from public.weddings w
      join public.users u on u.id = w.user_id
      where lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

drop policy if exists guest_photos_public_read on public.guest_photos;
create policy guest_photos_public_read on public.guest_photos
  for select to anon, authenticated
  using (status = 'approved');

drop policy if exists guest_photos_owner_all on public.guest_photos;
create policy guest_photos_owner_all on public.guest_photos
  for all to authenticated
  using (
    wedding_id in (
      select w.id from public.weddings w
      join public.users u on u.id = w.user_id
      where lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
  with check (
    wedding_id in (
      select w.id from public.weddings w
      join public.users u on u.id = w.user_id
      where lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

-- Storage: keep wedding-media public (created in 002). The server uploads
-- guest files with the service role, which bypasses storage RLS.
-- Pending photos are not linked on the site. Names are random.
insert into storage.buckets (id, name, public, file_size_limit)
values ('wedding-media', 'wedding-media', true, 12582912)
on conflict (id) do update set public = true;

drop policy if exists wedding_media_public_read on storage.objects;
create policy wedding_media_public_read on storage.objects
  for select to public
  using (bucket_id = 'wedding-media');
