-- Update default site price to ₹1,499 (149900 paise) if still at 99900 or 29900.
update public.app_settings
set
  value = jsonb_set(value, '{sitePricePaise}', '149900'::jsonb, true),
  updated_at = now()
where key = 'referral'
  and (
    value->>'sitePricePaise' is null
    or value->>'sitePricePaise' in ('99900', '29900')
  );
