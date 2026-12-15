-- Braves du Voile : tables et règles de sécurité Supabase
-- À coller une fois dans Supabase → SQL Editor → New query → Run.
-- Chaque joueur ne peut lire et écrire QUE sa propre sauvegarde. Le classement est lisible par tous.

-- Profils (pseudo unique)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  pseudo text unique not null check (pseudo ~ '^[a-z0-9_-]{3,16}$'),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profil lisible par tous" on public.profiles;
create policy "profil lisible par tous" on public.profiles for select using (true);
drop policy if exists "profil : le sien" on public.profiles;
create policy "profil : le sien" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profil : modifier le sien" on public.profiles;
create policy "profil : modifier le sien" on public.profiles for update using (auth.uid() = id);

-- Sauvegardes (une par joueur)
create table if not exists public.saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  v text,
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
drop policy if exists "sauvegarde : la sienne" on public.saves;
create policy "sauvegarde : la sienne" on public.saves for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Classement (lisible par tous, chacun écrit sa ligne)
create table if not exists public.scores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pseudo text not null,
  raid bigint not null default 0,
  prog int not null default 0,
  wins int not null default 0,
  lvl int not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.scores enable row level security;
drop policy if exists "classement lisible par tous" on public.scores;
create policy "classement lisible par tous" on public.scores for select using (true);
drop policy if exists "classement : sa ligne" on public.scores;
create policy "classement : sa ligne" on public.scores for insert with check (auth.uid() = user_id);
drop policy if exists "classement : modifier sa ligne" on public.scores;
create policy "classement : modifier sa ligne" on public.scores for update using (auth.uid() = user_id);

-- Journal des connexions (chacun ajoute les siennes ; seul le propriétaire du projet les voit, dans le Table Editor)
create table if not exists public.logins (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  at timestamptz not null default now(),
  src text, ua text, v text
);
alter table public.logins enable row level security;
drop policy if exists "journal : ajouter les siennes" on public.logins;
create policy "journal : ajouter les siennes" on public.logins for insert with check (auth.uid() = user_id);

-- Vue pratique pour toi : qui s'est connecté, quand, d'où (Table Editor → logins_view)
create or replace view public.logins_view with (security_invoker = true) as
  select l.at, p.pseudo, l.src, l.v, l.ua from public.logins l left join public.profiles p on p.id = l.user_id order by l.at desc;

-- Accès de l'API (utile si « Grant API access to new tables automatically » était décoché)
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.scores to anon, authenticated;
grant insert, update on public.profiles, public.scores to authenticated;
grant select, insert, update, delete on public.saves to authenticated;
grant insert on public.logins to authenticated;
grant usage, select on sequence public.logins_id_seq to authenticated;
