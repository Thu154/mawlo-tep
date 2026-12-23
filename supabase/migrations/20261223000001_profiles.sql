-- New tables give the browser roles no access until a migration grants it.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  role text not null default 'student' check (role in ('student', 'admin')),
  preferred_locale text not null default 'en' check (preferred_locale in ('en', 'th', 'my')),
  study_buddy text check (study_buddy in ('max', 'milo')),
  target_score smallint check (target_score between 0 and 120),
  exam_date date,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Students change these columns only. "role" is not in the list on purpose.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, preferred_locale, study_buddy, target_score, exam_date)
  on public.profiles to authenticated;

create policy "Read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- Every new account gets a student profile. Sign-up data is not trusted, so bad values
-- are replaced, and a role sent by the browser is ignored.
create function private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  wanted text := new.raw_user_meta_data ->> 'preferred_locale';
begin
  insert into public.profiles (user_id, display_name, preferred_locale)
  values (
    new.id,
    coalesce(nullif(btrim(left(btrim(new.raw_user_meta_data ->> 'display_name'), 40)), ''), 'Student'),
    case when wanted in ('en', 'th', 'my') then wanted else 'en' end
  );
  return new;
end;
$$;

create trigger create_profile_after_sign_up
  after insert on auth.users for each row execute function private.create_profile();
