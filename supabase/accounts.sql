-- Sleerace: eigen accounts voor spelers (8 dec 2026).
-- Eén keer plakken in Supabase > SQL Editor > Run. Opnieuw draaien kan geen kwaad.
-- Spelers loggen in met naam + wachtwoord, zonder e-mail: het spel maakt zelf een nep-adres uit de naam (zie src/account.js).
-- Een account maken kan alleen met een uitnodigingscode van iemand die al speelt. De allereerste speler wordt beheerder.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.spelers (
  id uuid primary key references auth.users(id) on delete cascade,
  naam text not null check (char_length(naam) between 2 and 12),
  beheerder boolean not null default false,
  uitgenodigd_door uuid references public.spelers(id) on delete set null,
  gemaakt timestamptz not null default now()
);
create unique index if not exists spelers_naam_uniek on public.spelers (lower(naam));

create table if not exists public.uitnodigingen (
  code text primary key,
  van uuid not null references public.spelers(id) on delete cascade,
  gebruikt_door uuid references public.spelers(id) on delete set null,
  gemaakt timestamptz not null default now()
);

-- Lezen mag alleen ingelogd; schrijven gaat alleen via de functies hieronder.
alter table public.spelers enable row level security;
alter table public.uitnodigingen enable row level security;
drop policy if exists "spelers zien elkaars naam" on public.spelers;
create policy "spelers zien elkaars naam" on public.spelers for select to authenticated using (true);
drop policy if exists "eigen uitnodigingen zien" on public.uitnodigingen;
create policy "eigen uitnodigingen zien" on public.uitnodigingen for select to authenticated using (van = auth.uid());

-- Aanmeldscherm (ook zonder account): wie nodigt uit met deze code? Leeg = code ongeldig of verlopen.
create or replace function public.wie_nodigt(p_code text) returns text
language sql stable security definer set search_path = public as $$
  select s.naam from uitnodigingen u join spelers s on s.id = u.van
  where u.code = upper(trim(p_code)) and u.gebruikt_door is null and u.gemaakt > now() - interval '14 days';
$$;

create or replace function public.naam_vrij(p_naam text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from spelers where lower(naam) = lower(trim(p_naam)));
$$;

-- Nog niemand? Dan mag de eerste zonder code (en wordt beheerder).
create or replace function public.is_eerste() returns boolean
language sql stable security definer set search_path = public as $$ select not exists (select 1 from spelers); $$;

-- Een ingelogde speler maakt een code voor een vriend: woord + 6 cijfers, 14 dagen geldig, voor één account. Max 10 per dag.
create or replace function public.nieuwe_uitnodiging() returns text
language plpgsql volatile security definer set search_path = public as $$
declare
  w text[] := array['SNEEUW','SLEE','IJS','BERG','PISTE','VLOK','MUTS','SKI','SPRONG','BOCHT','LAWINE','IGLO','STER','TURBO','BEER','VOS','UIL','WOLF'];
  c text; n int;
begin
  if auth.uid() is null or not exists (select 1 from spelers where id = auth.uid()) then raise exception 'niet ingelogd'; end if;
  select count(*) into n from uitnodigingen where van = auth.uid() and gemaakt > now() - interval '1 day';
  if n >= 10 then raise exception 'te veel uitnodigingen vandaag'; end if;
  loop
    c := w[1 + floor(random() * array_length(w, 1))::int] || '-' || lpad(floor(random() * 1000000)::int::text, 6, '0');
    exit when not exists (select 1 from uitnodigingen where code = c);
  end loop;
  insert into uitnodigingen (code, van) values (c, auth.uid());
  return c;
end $$;

-- Bij elk nieuw account: code controleren en de speler aanmaken. Klopt de code niet, dan wordt het account geweigerd.
create or replace function public.nieuwe_speler() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_code text := upper(trim(coalesce(new.raw_user_meta_data->>'uitnodiging', '')));
  v_naam text := trim(coalesce(new.raw_user_meta_data->>'naam', ''));
  v_van uuid; v_eerste boolean;
begin
  perform pg_advisory_xact_lock(4242);
  v_eerste := not exists (select 1 from spelers);
  if not v_eerste then
    select van into v_van from uitnodigingen
      where code = v_code and gebruikt_door is null and gemaakt > now() - interval '14 days' for update;
    if v_van is null then raise exception 'uitnodiging ongeldig'; end if;
  end if;
  insert into spelers (id, naam, beheerder, uitgenodigd_door) values (new.id, v_naam, v_eerste, v_van);
  if v_van is not null then update uitnodigingen set gebruikt_door = new.id where code = v_code; end if;
  return new;
end $$;
drop trigger if exists sleerace_nieuwe_speler on auth.users;
create trigger sleerace_nieuwe_speler after insert on auth.users for each row execute function public.nieuwe_speler();

-- Wachtwoord vergeten: de beheerder zet een nieuw wachtwoord (in het spel: tik op je naam > Beheer).
create or replace function public.zet_wachtwoord(p_naam text, p_wachtwoord text) returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from spelers where id = auth.uid() and beheerder) then raise exception 'alleen de beheerder'; end if;
  if char_length(p_wachtwoord) < 6 then raise exception 'wachtwoord te kort'; end if;
  update auth.users set encrypted_password = crypt(p_wachtwoord, gen_salt('bf'))
    where id = (select id from spelers where lower(naam) = lower(trim(p_naam)));
  if not found then raise exception 'speler niet gevonden'; end if;
end $$;

revoke execute on function public.nieuwe_uitnodiging() from anon;
revoke execute on function public.zet_wachtwoord(text, text) from anon;

-- Account verwijderen (15 dec 2026; de App Store eist dat een speler zijn account zelf kan verwijderen, in de app).
-- Verwijdert de ingelogde speler helemaal: inlog, naam (spelers) en zijn uitnodigingen. Uiterlijk en punten staan in het account zelf en gaan mee.
create or replace function public.verwijder_mijn_account() returns void
language plpgsql volatile security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'niet ingelogd'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke execute on function public.verwijder_mijn_account() from anon;
grant execute on function public.verwijder_mijn_account() to authenticated;
