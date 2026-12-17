-- One row per page visit, server-side checks and a spam limit.
alter table public.shared_experiments add column if not exists session_id uuid unique;
alter table public.shared_experiments add column if not exists updated_at timestamptz not null default now();

create table if not exists app_private.save_log (ip_hash text not null, at timestamptz not null default now());
create index if not exists save_log_at on app_private.save_log (at);
revoke all on app_private.save_log from public, anon;

create or replace function public.save_reading(p_session uuid, p_slug text, p_payload jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  ip text;
begin
  if p_session is null or p_slug is null or p_slug not in (
    '01-compound-pendulum','02-newtons-rings','03-youngs-modulus','04-refractive-index-sugar',
    '05-viscosity-capillary','06-diffraction-grating','07-lees-method','08-laurent-polarimeter') then
    raise exception 'unknown practical' using errcode = '22023';
  end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' or pg_column_size(p_payload) > 16384
     or coalesce(p_payload ->> '_device', '') !~ '^([0-9a-f-]{36}|unknown)$' then
    raise exception 'invalid readings' using errcode = '22023';
  end if;
  if (select count(*) from jsonb_each(p_payload)) not between 4 and 400
     or exists (select 1 from jsonb_each(p_payload) e
                where jsonb_typeof(e.value) not in ('string','boolean','number')
                   or length(e.value #>> '{}') > 100 or length(e.key) > 80) then
    raise exception 'invalid readings' using errcode = '22023';
  end if;

  -- limits are generous because a whole class can share one campus address
  ip := md5(coalesce(current_setting('request.headers', true)::json ->> 'cf-connecting-ip',
                     current_setting('request.headers', true)::json ->> 'x-forwarded-for', ''));
  delete from app_private.save_log where at < now() - interval '1 hour';
  if (select count(*) from app_private.save_log where ip_hash = ip) >= 1500
     or (not exists (select 1 from public.shared_experiments where session_id = p_session)
         and (select count(*) from public.shared_experiments
              where session_id is not null and created_at > now() - interval '1 day') >= 3000) then
    raise exception 'too many saves, try later' using errcode = 'PT429';
  end if;
  insert into app_private.save_log (ip_hash) values (ip);

  insert into public.shared_experiments (session_id, share_token, experiment_slug, title, payload)
  values (p_session, gen_random_uuid(), p_slug, '[auto] ' || p_slug, p_payload)
  on conflict (session_id) do update
    set payload = excluded.payload, updated_at = now()
    where public.shared_experiments.experiment_slug = excluded.experiment_slug;
end $$;
revoke all on function public.save_reading(uuid, text, jsonb) from public;
grant execute on function public.save_reading(uuid, text, jsonb) to anon;

-- all new saves go through the checked function
revoke insert on public.shared_experiments from anon;
