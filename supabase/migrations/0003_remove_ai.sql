-- ===========================================================================
-- Motorika – Umstellung auf den Motorika-Assistenten (regelbasiert, im Browser)
--
-- 1. Die Zähltabelle ai_usage wird nicht mehr gebraucht und gelöscht.
-- 2. Der Übungskatalog liegt jetzt als Bibliothek in der App
--    (src/data/library, 129 illustrierte Übungen, DE/FR). Die Tabelle
--    exercises wird vom Code nicht mehr gelesen und gelöscht (inkl. Policies,
--    Indizes und Trigger; seed.sql entfällt).
-- 3. Neu: child_profiles – gespeicherte, pseudonymisierte Kinderprofile
--    (nur Kürzel, nie ein Name). Strikt nur für die Eigentümer:in (RLS).
-- 4. purge_expired_data(): ohne ai_usage, zusätzlich Kinderprofile, die
--    länger als die Aufbewahrungsdauer des Kontos nicht benutzt wurden.
--
-- Wiederholt ausführbar (if exists / or replace).
-- ===========================================================================


-- ---------------------------------------------------------------------------
-- 1. ai_usage entfernen
-- ---------------------------------------------------------------------------
drop table if exists public.ai_usage cascade;


-- ---------------------------------------------------------------------------
-- 2. exercises entfernen (Katalog ist Teil der App)
-- ---------------------------------------------------------------------------
drop table if exists public.exercises cascade;


-- ---------------------------------------------------------------------------
-- 3. child_profiles: gespeicherte Kinderprofile (pseudonymisiert)
--    data enthält das Formular (Alter, Schwierigkeiten, Förderziele,
--    Besonderheiten, Rahmen) – Gesundheitsdaten i. S. v. Art. 9 DSGVO,
--    daher nur mit Kürzel und nur auf ausdrücklichen Wunsch gespeichert.
-- ---------------------------------------------------------------------------
create table if not exists public.child_profiles (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  pseudonym        text not null check (char_length(pseudonym) between 1 and 12),
  data             jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 20000),
  recent_exercises text[] not null default '{}' check (cardinality(recent_exercises) <= 60),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

comment on table public.child_profiles is
  'Pseudonymisierte Kinderprofile der Fachkraft (Kürzel statt Name). Löschung nach retention_days ohne Nutzung.';

create index if not exists child_profiles_user_updated_idx
  on public.child_profiles (user_id, updated_at desc);

-- updated_at wird vom Client mitgeschickt, der Trigger setzt es zusätzlich
-- serverseitig (maßgeblich für die automatische Löschung).
drop trigger if exists child_profiles_updated_at on public.child_profiles;
create trigger child_profiles_updated_at
  before update on public.child_profiles
  for each row execute function public.set_updated_at();

alter table public.child_profiles enable row level security;

drop policy if exists "child_profiles_select_own" on public.child_profiles;
create policy "child_profiles_select_own" on public.child_profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "child_profiles_insert_own" on public.child_profiles;
create policy "child_profiles_insert_own" on public.child_profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "child_profiles_update_own" on public.child_profiles;
create policy "child_profiles_update_own" on public.child_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "child_profiles_delete_own" on public.child_profiles;
create policy "child_profiles_delete_own" on public.child_profiles
  for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.child_profiles from anon;
revoke all on public.child_profiles from authenticated;
grant select, delete on public.child_profiles to authenticated;
grant insert (user_id, pseudonym, data, recent_exercises, updated_at) on public.child_profiles to authenticated;
grant update (pseudonym, data, recent_exercises, updated_at) on public.child_profiles to authenticated;


-- ---------------------------------------------------------------------------
-- 4. Konto löschen (Art. 17 DSGVO)
-- Unverändert: Löschen aus auth.users; profiles, generations, consent_events
-- und child_profiles folgen per ON DELETE CASCADE. Neu definiert, damit der
-- Kommentar stimmt und die Funktion auch ohne 0001 vollständig ist.
-- ---------------------------------------------------------------------------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  -- ausdrücklich zuerst die Kinderprofile (Gesundheitsdaten), dann das Konto
  delete from public.child_profiles where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;


-- ---------------------------------------------------------------------------
-- 5. Aufbewahrung: abgelaufene Ergebnisse und lange nicht benutzte Profile
-- ---------------------------------------------------------------------------
create or replace function public.purge_expired_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.generations where expires_at is not null and expires_at < now();

  delete from public.child_profiles c
   using public.profiles p
   where p.id = c.user_id
     and c.updated_at < now() - make_interval(days => p.retention_days);

  -- Profile ohne Fachkraft-Profil (sollte nicht vorkommen): Standard 365 Tage
  delete from public.child_profiles c
   where not exists (select 1 from public.profiles p where p.id = c.user_id)
     and c.updated_at < now() - interval '365 days';
end;
$$;

revoke all on function public.purge_expired_data() from public, anon, authenticated;

-- Der tägliche pg_cron-Job aus 0001 ('motorika-purge-expired') ruft weiterhin
-- public.purge_expired_data() auf – keine Änderung nötig.
