-- Update default site price to ₹299 (29900 paise) if still at the initial 99900 default.
update public.app_settings
set
  value = jsonb_set(value, '{sitePricePaise}', '29900'::jsonb, true),
  updated_at = now()
where key = 'referral'
  and (value->>'sitePricePaise' is null or value->>'sitePricePaise' = '99900');
