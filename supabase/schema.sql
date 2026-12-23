-- Orlo & Filo — salvataggio online degli account.
-- Da incollare una volta nell'editor SQL di un progetto Supabase (SQL Editor → New query → Run).
-- Le tabelle non sono leggibili dall'esterno: il gioco usa solo le tre funzioni qui sotto,
-- che controllano nome e password a ogni chiamata.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.orlofilo_users (
  name         text primary key,              -- nome in minuscolo, usato per l'accesso
  display      text not null,                 -- nome come l'ha scritto la giocatrice
  pin_hash     text not null,                 -- password cifrata (bcrypt)
  data         jsonb not null default '{}'::jsonb,
  updated_at   timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  fails        int not null default 0,
  locked_until timestamptz
);

-- versioni precedenti della partita (al massimo 10 per account, una all'ora)
create table if not exists public.orlofilo_history (
  id       bigserial primary key,
  name     text not null references public.orlofilo_users(name) on delete cascade,
  data     jsonb not null,
  saved_at timestamptz not null default now()
);
create index if not exists orlofilo_history_name on public.orlofilo_history (name, saved_at desc);

alter table public.orlofilo_users   enable row level security;
alter table public.orlofilo_history enable row level security;
revoke all on public.orlofilo_users, public.orlofilo_history from anon, authenticated;

-- controllo di nome e password; dopo 8 errori l'account si blocca per 10 minuti
create or replace function public.orlofilo_auth(p_name text, p_pin text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare u record;
begin
  select name, pin_hash, fails, locked_until into u from orlofilo_users where name = lower(trim(p_name)) for update;
  if not found then return 'nouser'; end if;
  if u.locked_until is not null and u.locked_until > now() then return 'locked'; end if;
  if u.pin_hash <> crypt(coalesce(p_pin, ''), u.pin_hash) then
    update orlofilo_users set fails = u.fails + 1,
      locked_until = case when u.fails + 1 >= 8 then now() + interval '10 minutes' end
      where name = u.name;
    return 'bad';
  end if;
  if u.fails > 0 then update orlofilo_users set fails = 0, locked_until = null where name = u.name; end if;
  return 'ok';
end $$;
revoke execute on function public.orlofilo_auth(text, text) from public, anon, authenticated;

create or replace function public.orlofilo_register(p_name text, p_pin text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare n text := lower(trim(coalesce(p_name, '')));
begin
  if n = '' or length(n) > 24 then return jsonb_build_object('ok', false, 'err', 'nome'); end if;
  if length(coalesce(p_pin, '')) not between 8 and 64 then return jsonb_build_object('ok', false, 'err', 'password'); end if;
  if pg_column_size(p_data) > 1000000 then return jsonb_build_object('ok', false, 'err', 'troppo'); end if;
  -- la registrazione è aperta a chiunque abbia la chiave pubblica: un tetto al giorno limita gli abusi
  if (select count(*) from orlofilo_users where created_at > now() - interval '1 day') >= 100 then return jsonb_build_object('ok', false, 'err', 'pieno'); end if;
  if exists (select 1 from orlofilo_users where name = n) then return jsonb_build_object('ok', false, 'err', 'esiste'); end if;
  insert into orlofilo_users (name, display, pin_hash, data)
    values (n, left(trim(p_name), 24), crypt(coalesce(p_pin, ''), gen_salt('bf', 8)), coalesce(p_data, '{}'::jsonb));
  return jsonb_build_object('ok', true, 'name', left(trim(p_name), 24), 'updated_at', now());
end $$;

create or replace function public.orlofilo_login(p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare st text := orlofilo_auth(p_name, p_pin); u record;
begin
  if st <> 'ok' then return jsonb_build_object('ok', false, 'err', st); end if;
  select display, data, updated_at into u from orlofilo_users where name = lower(trim(p_name));
  return jsonb_build_object('ok', true, 'name', u.display, 'data', u.data, 'updated_at', u.updated_at);
end $$;

create or replace function public.orlofilo_save(p_name text, p_pin text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare st text := orlofilo_auth(p_name, p_pin); n text := lower(trim(p_name));
begin
  if st <> 'ok' then return jsonb_build_object('ok', false, 'err', st); end if;
  if p_data is null or pg_column_size(p_data) > 1000000 then return jsonb_build_object('ok', false, 'err', 'troppo'); end if;
  insert into orlofilo_history (name, data)
    select name, data from orlofilo_users
    where name = n and not exists (select 1 from orlofilo_history h where h.name = n and h.saved_at > now() - interval '1 hour');
  delete from orlofilo_history where name = n and id not in (select id from orlofilo_history where name = n order by saved_at desc limit 10);
  update orlofilo_users set data = p_data, updated_at = now() where name = n;
  return jsonb_build_object('ok', true, 'updated_at', now());
end $$;

revoke execute on function public.orlofilo_register(text, text, jsonb), public.orlofilo_login(text, text), public.orlofilo_save(text, text, jsonb) from public;
grant execute on function public.orlofilo_register(text, text, jsonb) to anon, authenticated;
grant execute on function public.orlofilo_login(text, text)           to anon, authenticated;
grant execute on function public.orlofilo_save(text, text, jsonb)     to anon, authenticated;
