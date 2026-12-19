-- Replace the first batch of luxury entries with original designs.
-- Old rows are hidden, not deleted.
update public.templates
set status = 'hidden', listed = false, updated_at = now()
where id in (
  'celestial-palace','rajwada-utsav','the-heirloom-album','kosi-sunrise','kumaoni-aipan','ganapati-darbar',
  'shubh-mahal','the-maharaja','golden-lotus','sheesh-mahal','gulmohar-bagh','pearl-pavilion'
);

insert into public.templates (id, name, tier, price_inr, status, listed, blurb, accent, sort) values
  ('deepotsav-ghat','Deepotsav Ghat','luxury',2999,'live',true,'Light the lamps and drift down a dusk river under marigold arches.','#12414A',100),
  ('banyan-vows','Banyan Vows','luxury',2999,'coming_soon',false,'Ribbons and lanterns under an old banyan tree.','#2F4A2A',101),
  ('monsoon-courtyard','Monsoon Courtyard','luxury',2999,'coming_soon',false,'Rain on a tiled courtyard with brass pots.','#23505C',102),
  ('saffron-caravan','Saffron Caravan','luxury',2999,'coming_soon',false,'A desert journey of tents and camel bells.','#B5651D',103),
  ('tea-hill-morning','Tea Hill Morning','luxury',2999,'coming_soon',false,'Mist lifting off terraced tea gardens.','#3E6B4F',104),
  ('coral-shore','Coral Shore','luxury',2999,'coming_soon',false,'A seaside mandap at low tide.','#C8644B',105),
  ('kite-terrace','Kite Terrace','luxury',2999,'coming_soon',false,'Rooftops and paper kites in a winter sky.','#2E5AA8',106),
  ('indigo-loom','Indigo Loom','luxury',2999,'coming_soon',false,'Block-printed cloth unrolling into the story.','#26336B',107),
  ('mango-orchard','Mango Orchard','luxury',2999,'coming_soon',false,'A swing and fairy lights among mango trees.','#9A7B12',108),
  ('snow-deodar','Snow Deodar','luxury',2999,'coming_soon',false,'A hill wedding among deodars and first snow.','#4A6274',109),
  ('clay-and-conch','Clay and Conch','luxury',2999,'coming_soon',false,'Terracotta panels and conch-shell white.','#9C4A2F',110),
  ('midnight-jasmine','Midnight Jasmine','luxury',2999,'coming_soon',false,'Jasmine strings opening in the dark.','#1D2340',111)
on conflict (id) do nothing;

alter table public.weddings drop constraint if exists weddings_template_id_check;
alter table public.weddings add constraint weddings_template_id_check check (
  template_id in (
    'royal-temple','peacock-garden','rajasthani-palace','kerala-temple','minimal-floral',
    'anand-karaj','lotus-pond','mughal-marble','sindoor-maroon','deepotsav-ghat'
  )
);
