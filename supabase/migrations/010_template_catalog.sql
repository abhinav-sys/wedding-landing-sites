-- Dynamic template catalog: tier, price and visibility live in the database.
create table if not exists public.templates (
  id text primary key,
  name text not null,
  tier text not null default 'standard' check (tier in ('standard', 'premium', 'luxury')),
  price_inr integer not null check (price_inr >= 0),
  status text not null default 'coming_soon' check (status in ('live', 'coming_soon', 'hidden')),
  listed boolean not null default true,
  blurb text not null default '',
  accent text not null default '#7A1F2B',
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.templates enable row level security;
-- Public read of listed templates; writes go through the service role only.
drop policy if exists templates_public_read on public.templates;
create policy templates_public_read on public.templates for select using (listed = true);

-- Seed (matches src/lib/template-catalog.ts). Re-running keeps admin edits.
insert into public.templates (id, name, tier, price_inr, status, listed, blurb, accent, sort) values
  ('royal-temple','Royal Temple','premium',1499,'live',true,'Mandir silhouette, hanging bells, misty hills — ceremonial grandeur.','#7A1F2B',10),
  ('peacock-garden','Peacock Garden','standard',299,'live',true,'Emerald peacock feathers and garden romance.','#0E6B5C',20),
  ('rajasthani-palace','Rajasthani Palace','standard',299,'live',true,'Jharokha windows, pink-stone haveli arches, desert sunset.','#8B3A1A',21),
  ('kerala-temple','Kerala Temple','standard',299,'live',true,'Temple lamps, banana leaf green and kasavu gold.','#B8860B',22),
  ('minimal-floral','Minimal Floral','standard',299,'live',true,'Quiet, airy florals for a modern ceremony.','#C9607A',23),
  ('anand-karaj','Anand Karaj','standard',299,'live',true,'Respectful Sikh wedding invitation with Gurbani motifs.','#1F3A5F',24),
  ('lotus-pond','Lotus Pond','standard',299,'live',true,'Still water, lotus blooms and soft dawn light.','#D26A8A',25),
  ('mughal-marble','Mughal Marble','standard',299,'live',true,'Inlaid marble, arches and a royal courtyard.','#2F4F4F',26),
  ('sindoor-maroon','Sindoor Maroon','standard',299,'live',true,'Deep maroon and gold — a classic bridal palette.','#7A1230',27),
  ('celestial-palace','Celestial Palace','luxury',2999,'live',true,'A moonlit 3D palace on a lake — open the star gate.','#524487',100),
  ('rajwada-utsav','Rajwada Utsav','luxury',2999,'coming_soon',true,'A Rajput royal-court celebration in crimson and gold.','#4A0C18',101),
  ('the-heirloom-album','The Heirloom Album','luxury',2999,'coming_soon',true,'A keepsake album that turns page by page.','#50131F',102),
  ('kosi-sunrise','Kosi Sunrise','luxury',2999,'coming_soon',true,'River-bank sunrise in teal and honey light.','#0C3941',103),
  ('kumaoni-aipan','Kumaoni Aipan','luxury',2999,'coming_soon',true,'Hand-drawn Aipan folk art from the Kumaon hills.','#81271B',104),
  ('ganapati-darbar','Ganapati Darbar','luxury',2999,'coming_soon',true,'Ganesh blessings in a grand darbar hall.','#7A1F2B',105),
  ('shubh-mahal','Shubh Mahal','luxury',2999,'coming_soon',true,'An auspicious palace with Shubh Labh motifs.','#7A4B12',106),
  ('the-maharaja','The Maharaja','luxury',2999,'coming_soon',true,'Regal procession and royal regalia.','#3A1030',107),
  ('golden-lotus','Golden Lotus','luxury',2999,'coming_soon',true,'A giant gold lotus unfolding in the dark.','#8A5A12',108),
  ('sheesh-mahal','Sheesh Mahal','luxury',2999,'coming_soon',true,'A palace of mirrors and a thousand reflected lamps.','#1A2748',109),
  ('gulmohar-bagh','Gulmohar Bagh','luxury',2999,'coming_soon',true,'Flame-red gulmohar garden at golden hour.','#B23A1E',110),
  ('pearl-pavilion','Pearl Pavilion','luxury',2999,'coming_soon',true,'A pearl-white pavilion floating on a still lake.','#5C6B8A',111)
on conflict (id) do nothing;

-- Allow the new luxury template on weddings.
alter table public.weddings drop constraint if exists weddings_template_id_check;
alter table public.weddings add constraint weddings_template_id_check check (
  template_id in (
    'royal-temple','peacock-garden','rajasthani-palace','kerala-temple','minimal-floral',
    'anand-karaj','lotus-pond','mughal-marble','sindoor-maroon','celestial-palace'
  )
);
