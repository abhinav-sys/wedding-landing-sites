-- Editable price categories. Templates inherit the category price unless they set their own.
create table if not exists public.price_tiers (
  id text primary key,
  name text not null,
  price_inr integer not null check (price_inr > 0),
  description text not null default '',
  features text[] not null default '{}',
  sort integer not null default 0,
  active boolean not null default true
);

alter table public.price_tiers enable row level security;
drop policy if exists price_tiers_public_read on public.price_tiers;
create policy price_tiers_public_read on public.price_tiers for select using (active = true);

insert into public.price_tiers (id, name, price_inr, description, features, sort) values
  ('standard','Standard',299,'Elegant illustrated designs at an easy price.',
    array['Animated invitation','RSVP dashboard','WhatsApp links and QR code','Live for 1 year'],10),
  ('premium','Premium',1499,'Our flagship Royal Temple experience.',
    array['Scroll-through temple story','RSVP dashboard','Hindi and English','Live for 1 year'],20),
  ('luxury','Luxury',2999,'Interactive 3D scenes your guests walk through.',
    array['3D scenes with an opening moment','RSVP dashboard','Hindi and English','Live for 1 year'],30)
on conflict (id) do nothing;

alter table public.templates drop constraint if exists templates_tier_check;
alter table public.templates drop constraint if exists templates_tier_fkey;
alter table public.templates add constraint templates_tier_fkey
  foreign key (tier) references public.price_tiers (id) on delete restrict;

alter table public.templates alter column price_inr drop not null;
alter table public.templates add column if not exists badge text not null default ''
  check (badge in ('', 'new', 'popular'));

-- A price equal to the category price becomes "inherit", so repricing a category reaches it.
update public.templates t set price_inr = null
  from public.price_tiers p where t.tier = p.id and t.price_inr = p.price_inr;
