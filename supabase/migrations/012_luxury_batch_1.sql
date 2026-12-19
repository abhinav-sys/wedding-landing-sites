-- Luxury batch 1: scenes are built. They stay unlisted until reviewed.
update public.templates
set status = 'live', listed = false, updated_at = now()
where id in ('banyan-vows','monsoon-courtyard','saffron-caravan');

alter table public.weddings drop constraint if exists weddings_template_id_check;
alter table public.weddings add constraint weddings_template_id_check check (
  template_id in (
    'royal-temple','peacock-garden','rajasthani-palace','kerala-temple','minimal-floral',
    'anand-karaj','lotus-pond','mughal-marble','sindoor-maroon','deepotsav-ghat',
    'banyan-vows','monsoon-courtyard','saffron-caravan'
  )
);
