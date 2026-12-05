-- Run this once in the Supabase SQL Editor.
create table if not exists public.name_logs (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 40),
  style_name text not null check (char_length(style_name) between 1 and 80),
  created_at timestamptz not null default now()
);

alter table public.name_logs enable row level security;

revoke all on table public.name_logs from anon, authenticated;
grant insert (name, style_name) on table public.name_logs to anon;
grant select (id, name, style_name, created_at) on table public.name_logs to authenticated;

drop policy if exists "Visitors may insert valid name-use logs" on public.name_logs;
create policy "Visitors may insert valid name-use logs"
  on public.name_logs
  for insert
  to anon
  with check (
    char_length(name) between 1 and 40
    and char_length(style_name) between 1 and 80
  );

drop policy if exists "Only the configured admin may read name-use logs" on public.name_logs;
create policy "Only the configured admin may read name-use logs"
  on public.name_logs
  for select
  to authenticated
  using ((select auth.jwt() ->> 'email') = 'mhmdsammtyy466@gmail.com');

create index if not exists name_logs_created_at_desc_idx
  on public.name_logs (created_at desc);
