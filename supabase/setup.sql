-- ===========================================================================
-- Motorika – komplette Einrichtung in EINEM Schritt / installation complète
--
-- DE: Im Supabase-Dashboard → SQL Editor → „New query“ den GESAMTEN Inhalt
--     dieser Datei einfügen und „Run“ klicken. Nur einmal auf einem NEUEN
--     Projekt ausführen (Region Frankfurt / eu-central-1).
-- FR : Dans Supabase → SQL Editor → « New query », coller TOUT ce fichier puis
--      cliquer sur « Run ». Une seule fois, sur un projet NEUF (Francfort).
--
-- Automatisch erzeugt aus supabase/migrations/ (0001_init.sql, 0002_profile_locale.sql, 0003_remove_ai.sql).
-- Nicht von Hand ändern; neu erzeugen mit: npm run build:setup-sql
-- ===========================================================================


-- >>> 0001_init.sql

-- ===========================================================================
-- Motorika – Initiales Schema
-- Projekt in der Region EU (Frankfurt, eu-central-1) anlegen.
-- Ausführen im Supabase SQL Editor oder mit `supabase db push`.
--
-- Grundsätze:
--   * RLS auf ALLEN Tabellen. Katalog öffentlich lesbar, alles andere strikt
--     nur für die Eigentümer:in (auth.uid() = user_id).
--   * Keine Klarnamen von Kindern: Eingaben werden serverseitig gefiltert,
--     die Oberfläche arbeitet mit Kürzeln.
--   * Gespeicherte Ergebnisse verfallen automatisch (retention_days).
-- ===========================================================================


-- ---------------------------------------------------------------------------
-- Hilfsfunktion: updated_at pflegen
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles: 1:1 zu auth.users
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  display_name   text check (display_name is null or char_length(display_name) <= 80),
  profession     text not null default 'andere'
                 check (profession in ('psychomotorik', 'ergotherapie', 'andere')),
  locale         text not null default 'de' check (locale in ('de', 'fr', 'lb', 'en')),
  plan           text not null default 'free' check (plan in ('free', 'pro')),
  retention_days integer not null default 365 check (retention_days in (30, 90, 365)),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

comment on table public.profiles is 'Profil der Fachkraft. plan wird nur serverseitig (z. B. Stripe-Webhook mit service_role) geändert.';

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- exercises: öffentlicher Übungskatalog (Elternbereich)
-- ---------------------------------------------------------------------------
create table if not exists public.exercises (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        text not null,
  summary      text not null default '',
  category     text not null check (category in
                 ('bewegungsspiele', 'feinmotorik', 'grobmotorik', 'konzentration', 'entspannung')),
  age_groups   text[] not null default '{}',
  focus_areas  text[] not null default '{}',
  material     text[] not null default '{}',
  steps        text[] not null default '{}',
  variations   text[] not null default '{}',
  duration_min integer not null default 10 check (duration_min between 1 and 120),
  lang         text not null default 'de',
  published    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint exercises_age_groups_valid check (age_groups <@ array['3-4', '5-6', '7-8']::text[]),
  constraint exercises_focus_valid check (focus_areas <@ array['balance', 'stifthaltung', 'kraft', 'aufmerksamkeit']::text[])
);

create index if not exists exercises_published_idx on public.exercises (published, lang);
create index if not exists exercises_age_groups_idx on public.exercises using gin (age_groups);
create index if not exists exercises_focus_idx on public.exercises using gin (focus_areas);

drop trigger if exists exercises_updated_at on public.exercises;
create trigger exercises_updated_at
  before update on public.exercises
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- generations: gespeicherte KI-Ergebnisse (Verlauf / Vorlagen)
-- ---------------------------------------------------------------------------
create table if not exists public.generations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind        text not null check (kind in
                ('stunde', 'arbeitsblatt', 'material', 'foerderziel', 'diagnose', 'bericht', 'frei')),
  title       text not null default '' check (char_length(title) <= 200),
  input       jsonb not null default '{}'::jsonb,
  output      jsonb not null default '{}'::jsonb,
  is_template boolean not null default false,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz
);

create index if not exists generations_user_created_idx on public.generations (user_id, created_at desc);
create index if not exists generations_expires_idx on public.generations (expires_at) where expires_at is not null;

-- Ablaufdatum aus der Aufbewahrungsdauer des Profils berechnen.
-- Vorlagen (is_template) laufen nicht ab.
create or replace function public.generations_set_expiry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  days integer;
begin
  if new.is_template then
    new.expires_at := null;
  else
    select p.retention_days into days from public.profiles p where p.id = new.user_id;
    new.expires_at := coalesce(new.created_at, now()) + make_interval(days => coalesce(days, 365));
  end if;
  return new;
end;
$$;

drop trigger if exists generations_expiry on public.generations;
create trigger generations_expiry
  before insert or update of is_template on public.generations
  for each row execute function public.generations_set_expiry();

-- Bei Änderung der Aufbewahrungsdauer bestehende Einträge neu berechnen.
create or replace function public.profiles_retention_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.retention_days is distinct from old.retention_days then
    update public.generations g
       set expires_at = g.created_at + make_interval(days => new.retention_days)
     where g.user_id = new.id
       and g.is_template = false;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_retention on public.profiles;
create trigger profiles_retention
  after update of retention_days on public.profiles
  for each row execute function public.profiles_retention_changed();

-- ---------------------------------------------------------------------------
-- consent_events: protokollierte Einwilligungen / Bestätigungen
-- ---------------------------------------------------------------------------
create table if not exists public.consent_events (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('privacy_policy', 'no_child_identifiers')),
  version    text not null check (char_length(version) <= 40),
  created_at timestamptz not null default now()
);

create index if not exists consent_events_user_idx on public.consent_events (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- ai_usage: Zähler für das Tageslimit (enthält KEINE Prompts)
-- ---------------------------------------------------------------------------
create table if not exists public.ai_usage (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text not null check (char_length(kind) <= 30),
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_user_created_idx on public.ai_usage (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Profil + Einwilligungen bei der Registrierung anlegen
-- (Einwilligungen kommen aus raw_user_meta_data, Zeitstempel = Serverzeit)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  prof text := meta ->> 'profession';
begin
  insert into public.profiles (id, display_name, profession)
  values (
    new.id,
    nullif(left(trim(coalesce(meta ->> 'display_name', '')), 80), ''),
    case when prof in ('psychomotorik', 'ergotherapie', 'andere') then prof else 'andere' end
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===========================================================================
-- Row Level Security
-- ===========================================================================
alter table public.profiles       enable row level security;
alter table public.exercises      enable row level security;
alter table public.generations    enable row level security;
alter table public.consent_events enable row level security;
alter table public.ai_usage       enable row level security;

-- profiles: nur eigenes Profil lesen/ändern. Kein Insert/Delete durch Clients
-- (Insert per Trigger, Delete per Kaskade aus auth.users).
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Spaltenrechte: plan darf NICHT vom Client geändert werden.
revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, profession, locale, retention_days) on public.profiles to authenticated;

-- exercises: öffentlich lesbar, wenn veröffentlicht. Schreiben nur service_role.
drop policy if exists "exercises_read_published" on public.exercises;
create policy "exercises_read_published" on public.exercises
  for select to anon, authenticated
  using (published = true);

revoke insert, update, delete on public.exercises from anon, authenticated;
grant select on public.exercises to anon, authenticated;

-- generations: vollständig nur für die Eigentümer:in
drop policy if exists "generations_select_own" on public.generations;
create policy "generations_select_own" on public.generations
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "generations_insert_own" on public.generations;
create policy "generations_insert_own" on public.generations
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "generations_update_own" on public.generations;
create policy "generations_update_own" on public.generations
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "generations_delete_own" on public.generations;
create policy "generations_delete_own" on public.generations
  for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.generations from anon;
grant select, insert, update, delete on public.generations to authenticated;

-- consent_events: lesen und ergänzen, nicht ändern oder löschen (Nachweis)
drop policy if exists "consent_select_own" on public.consent_events;
create policy "consent_select_own" on public.consent_events
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "consent_insert_own" on public.consent_events;
create policy "consent_insert_own" on public.consent_events
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.consent_events from anon;
revoke update, delete on public.consent_events from authenticated;
grant select, insert on public.consent_events to authenticated;

-- ai_usage: lesen und ergänzen (Tageslimit), nicht löschen
drop policy if exists "ai_usage_select_own" on public.ai_usage;
create policy "ai_usage_select_own" on public.ai_usage
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "ai_usage_insert_own" on public.ai_usage;
create policy "ai_usage_insert_own" on public.ai_usage
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.ai_usage from anon;
revoke update, delete on public.ai_usage from authenticated;
grant select, insert on public.ai_usage to authenticated;

-- ===========================================================================
-- Konto löschen (Art. 17 DSGVO)
-- Löscht den aktuell angemeldeten Nutzer aus auth.users. Alle eigenen Daten
-- (profiles, generations, consent_events, ai_usage) folgen per ON DELETE CASCADE.
-- ===========================================================================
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
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ===========================================================================
-- Aufbewahrung: abgelaufene Ergebnisse und alte Zählerstände löschen
-- ===========================================================================
create or replace function public.purge_expired_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.generations where expires_at is not null and expires_at < now();
  delete from public.ai_usage where created_at < now() - interval '30 days';
end;
$$;

revoke all on function public.purge_expired_data() from public, anon, authenticated;

-- Täglicher Job mit pg_cron (falls verfügbar).
-- Falls pg_cron noch nicht aktiv ist: Dashboard → Database → Extensions →
-- "pg_cron" aktivieren und danach diesen Block erneut ausführen:
--
--   select cron.schedule('motorika-purge-expired', '17 3 * * *',
--                        $cron$ select public.purge_expired_data(); $cron$);
do $do$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    begin
      create extension if not exists pg_cron with schema pg_catalog;
      perform cron.unschedule(jobid) from cron.job where jobname = 'motorika-purge-expired';
      perform cron.schedule(
        'motorika-purge-expired',
        '17 3 * * *',
        $cron$ select public.purge_expired_data(); $cron$
      );
    exception when others then
      raise notice 'pg_cron konnte nicht eingerichtet werden (%). Bitte manuell aktivieren, siehe Kommentar.', sqlerrm;
    end;
  else
    raise notice 'pg_cron nicht verfügbar – purge_expired_data() bitte extern täglich aufrufen.';
  end if;
end;
$do$;


-- >>> 0002_profile_locale.sql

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


-- >>> 0003_remove_ai.sql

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
