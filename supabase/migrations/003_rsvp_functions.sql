-- Per-function RSVP: meal choice + attendance per wedding event.
-- Apply after 002_referrals_rls.sql. Safe for existing rows (defaults).

alter table public.rsvps
  add column if not exists meal_choice text not null default 'veg';

alter table public.rsvps
  add column if not exists functions jsonb not null default '[]'::jsonb;

alter table public.rsvps drop constraint if exists rsvps_meal_choice_check;
alter table public.rsvps add constraint rsvps_meal_choice_check
  check (meal_choice in ('veg', 'non_veg', 'jain'));
