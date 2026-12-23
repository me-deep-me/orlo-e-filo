-- Orlo & Filo — Concorso della settimana: classifica online.
-- Da incollare una volta in Supabase → SQL Editor → Run (dopo schema.sql). Si può rilanciare senza danni.

create table if not exists public.orlofilo_weekly (
  week    text not null,                                   -- es. 2026-W52
  name    text not null references public.orlofilo_users(name) on delete cascade,
  display text not null,
  score   numeric not null,
  model   text,
  look    jsonb,
  at      timestamptz not null default now(),
  primary key (week, name)
);
alter table public.orlofilo_weekly enable row level security;   -- nessun accesso diretto: solo dalle funzioni qui sotto
revoke all on public.orlofilo_weekly from anon, authenticated;

create or replace function public.orlofilo_week_submit(p_name text, p_pin text, p_week text, p_score numeric, p_model text, p_look jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare st text := orlofilo_auth(p_name, p_pin); n text := lower(trim(p_name)); d text;
begin
  if st <> 'ok' then return jsonb_build_object('ok', false, 'err', st); end if;
  if p_week !~ '^\d{4}-W\d{2}$' or p_score is null or p_score < 0 or p_score > 10 or length(coalesce(p_model, '')) > 20 or pg_column_size(coalesce(p_look, '{}'::jsonb)) > 6000 then
    return jsonb_build_object('ok', false, 'err', 'dati');
  end if;
  select display into d from orlofilo_users where name = n;
  insert into orlofilo_weekly (week, name, display, score, model, look) values (p_week, n, d, round(p_score, 1), p_model, p_look)
    on conflict (week, name) do update set score = excluded.score, model = excluded.model, look = excluded.look, display = excluded.display, at = now()
    where excluded.score > orlofilo_weekly.score;
  delete from orlofilo_weekly where at < now() - interval '120 days';
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.orlofilo_week_top(p_week text) returns jsonb
language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', display, 'score', score, 'model', model, 'look', look) order by score desc, at asc), '[]'::jsonb)
  from (select display, score, model, look, at from orlofilo_weekly where week = p_week order by score desc, at asc limit 30) t;
$$;

grant execute on function public.orlofilo_week_submit(text, text, text, numeric, text, jsonb) to anon, authenticated;
grant execute on function public.orlofilo_week_top(text) to anon, authenticated;
