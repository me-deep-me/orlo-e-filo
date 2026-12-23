-- Orlo & Filo — promemoria sul telefono (notifiche). Da incollare una volta nell'SQL Editor di Supabase, dopo schema.sql.

create table if not exists public.orlofilo_push (
  endpoint   text primary key,
  name       text not null references public.orlofilo_users(name) on delete cascade,
  sub        jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists public.orlofilo_secret (k text primary key, v text not null);
alter table public.orlofilo_push   enable row level security;
alter table public.orlofilo_secret enable row level security;
revoke all on public.orlofilo_push, public.orlofilo_secret from anon, authenticated;
-- codice segreto usato dal server che manda i promemoria (si genera da solo)
insert into public.orlofilo_secret (k, v) values ('push', encode(extensions.gen_random_bytes(24), 'hex')) on conflict (k) do nothing;

-- il telefono si iscrive ai promemoria (serve nome e password)
create or replace function public.orlofilo_subscribe(p_name text, p_pin text, p_sub jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare st text := orlofilo_auth(p_name, p_pin);
begin
  if st <> 'ok' then return jsonb_build_object('ok', false, 'err', st); end if;
  if p_sub ->> 'endpoint' is null or length(p_sub ->> 'endpoint') > 1000 or pg_column_size(p_sub) > 4000
    -- il server dei promemoria scriverà a questo indirizzo: si accettano solo i servizi push dei browser
    or (p_sub ->> 'endpoint') !~ '^https://([a-z0-9-]+\.)*(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)/' then return jsonb_build_object('ok', false, 'err', 'sub'); end if;
  insert into orlofilo_push (endpoint, name, sub) values (p_sub ->> 'endpoint', lower(trim(p_name)), p_sub)
    on conflict (endpoint) do update set name = excluded.name, sub = excluded.sub;
  -- al massimo 5 dispositivi per account
  delete from orlofilo_push where name = lower(trim(p_name)) and endpoint not in
    (select endpoint from orlofilo_push where name = lower(trim(p_name)) order by (endpoint = p_sub ->> 'endpoint') desc, created_at desc limit 5);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.orlofilo_unsubscribe(p_name text, p_pin text, p_endpoint text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare st text := orlofilo_auth(p_name, p_pin);
begin
  if st <> 'ok' then return jsonb_build_object('ok', false, 'err', st); end if;
  delete from orlofilo_push where endpoint = p_endpoint and name = lower(trim(p_name));
  return jsonb_build_object('ok', true);
end $$;

-- il server toglie i telefoni che non rispondono più (controlla il codice segreto)
create or replace function public.orlofilo_push_gone(p_secret text, p_endpoint text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_secret is null or p_secret is distinct from (select v from orlofilo_secret where k = 'push') then raise exception 'non autorizzato'; end if;
  delete from orlofilo_push where endpoint = p_endpoint;
end $$;

-- elenco dei telefoni da avvisare: solo per il server dei promemoria (controlla il codice segreto)
create or replace function public.orlofilo_push_targets(p_secret text, p_date text) returns table (endpoint text, sub jsonb, display text, gift_done boolean, daily_done boolean)
language plpgsql security definer set search_path = public as $$
begin
  if p_secret is null or p_secret is distinct from (select v from orlofilo_secret where k = 'push') then raise exception 'non autorizzato'; end if;
  return query select p.endpoint, p.sub, u.display,
    coalesce((u.data -> 'gifts' -> p_date ->> 'gift') = '1', false),
    (u.data -> 'daily' -> p_date) is not null
    from orlofilo_push p join orlofilo_users u on u.name = p.name;
end $$;

grant execute on function public.orlofilo_subscribe(text, text, jsonb) to anon, authenticated;
grant execute on function public.orlofilo_unsubscribe(text, text, text) to anon, authenticated;
grant execute on function public.orlofilo_push_gone(text, text)      to anon, authenticated;
grant execute on function public.orlofilo_push_targets(text, text)     to anon, authenticated;

-- copia questo codice nelle variabili di Vercel come PUSH_SECRET
select v as push_secret from public.orlofilo_secret where k = 'push';
