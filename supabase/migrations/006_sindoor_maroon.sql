-- Allow the Sindoor Maroon flagship template.
alter table public.weddings drop constraint if exists weddings_template_id_check;
alter table public.weddings add constraint weddings_template_id_check check (
  template_id in (
    'royal-temple',
    'peacock-garden',
    'rajasthani-palace',
    'kerala-temple',
    'minimal-floral',
    'anand-karaj',
    'lotus-pond',
    'mughal-marble',
    'sindoor-maroon'
  )
);
