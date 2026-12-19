-- Sheesh Mahal: a new luxury 3D design, approved and listed.
insert into public.templates (id, name, tier, price_inr, status, listed, blurb, accent, sort)
values ('sheesh-mahal', 'Sheesh Mahal', 'luxury', null, 'live', true,
  'Walk through chambers of mirror and gold, one for each celebration.', '#7A2A52', 99)
-- 010 already holds a "coming soon" row for this id, so take the new details too.
on conflict (id) do update set status = 'live', listed = true, blurb = excluded.blurb,
  accent = excluded.accent, sort = excluded.sort, updated_at = now();

alter table public.weddings drop constraint if exists weddings_template_id_check;
alter table public.weddings add constraint weddings_template_id_check check (
  template_id in (
    'royal-temple','peacock-garden','rajasthani-palace','kerala-temple','minimal-floral',
    'anand-karaj','lotus-pond','mughal-marble','sindoor-maroon','deepotsav-ghat',
    'banyan-vows','monsoon-courtyard','saffron-caravan','sheesh-mahal'
  )
);
