-- Admin CRM & login tracking fields on public.users.
alter table public.users add column if not exists phone text not null default '';
alter table public.users add column if not exists last_login_at timestamptz;
alter table public.users add column if not exists login_count integer not null default 0;
alter table public.users add column if not exists followup_status text not null default 'new'
  check (followup_status in ('new', 'contacted', 'interested', 'paid', 'not_interested'));
alter table public.users add column if not exists followup_note text not null default '';
alter table public.users add column if not exists next_followup_at timestamptz;
