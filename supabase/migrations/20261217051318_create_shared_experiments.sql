create schema if not exists app_private;
revoke all on schema app_private from public;
grant usage on schema app_private to anon;

create or replace function app_private.current_share_token()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select lower(coalesce(
    current_setting('request.headers', true)::json ->> 'x-share-token',
    ''
  ));
$$;
revoke all on function app_private.current_share_token() from public;
grant execute on function app_private.current_share_token() to anon;

create table public.shared_experiments (
  id uuid primary key default gen_random_uuid(),
  share_token uuid not null unique,
  experiment_slug text not null check (experiment_slug ~ '^[a-z0-9-]{1,80}$'),
  title text not null check (char_length(title) between 1 and 200),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 65536),
  created_at timestamptz not null default now()
);

alter table public.shared_experiments enable row level security;

revoke all on table public.shared_experiments from anon, authenticated;
grant select, insert on table public.shared_experiments to anon;

create policy "Read only with matching share token"
  on public.shared_experiments
  for select
  to anon
  using (share_token::text = (select app_private.current_share_token()));

create policy "Insert only with matching share token"
  on public.shared_experiments
  for insert
  to anon
  with check (share_token::text = (select app_private.current_share_token()));