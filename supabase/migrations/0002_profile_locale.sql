-- ===========================================================================
-- Motorika – Sprache beim Registrieren übernehmen (DE/FR)
-- Der Signup-Trigger liest zusätzlich raw_user_meta_data->>'locale' und
-- schreibt es nach profiles.locale. Danach kann die Person die Sprache selbst
-- ändern (Spaltenrecht UPDATE(locale) besteht bereits, RLS: nur eigenes Profil).
-- ===========================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  prof text := meta ->> 'profession';
  loc  text := meta ->> 'locale';
begin
  insert into public.profiles (id, display_name, profession, locale)
  values (
    new.id,
    nullif(left(trim(coalesce(meta ->> 'display_name', '')), 80), ''),
    case when prof in ('psychomotorik', 'ergotherapie', 'andere') then prof else 'andere' end,
    case when loc in ('de', 'fr', 'lb', 'en') then loc else 'de' end
  )
  on conflict (id) do nothing;

  if coalesce(meta ->> 'consent_privacy_version', '') <> '' then
    insert into public.consent_events (user_id, kind, version)
    values (new.id, 'privacy_policy', left(meta ->> 'consent_privacy_version', 40));
  end if;

  if coalesce(meta ->> 'consent_no_child_identifiers_version', '') <> '' then
    insert into public.consent_events (user_id, kind, version)
    values (new.id, 'no_child_identifiers', left(meta ->> 'consent_no_child_identifiers_version', 40));
  end if;

  return new;
end;
$$;
