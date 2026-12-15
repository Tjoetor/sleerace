-- Sleerace, 15 dec 2026: één keer plakken in Supabase > SQL Editor > Run (opnieuw draaien kan geen kwaad).
-- Maakt "account verwijderen" in het spel mogelijk (nodig voor de App Store). Staat ook onderaan accounts.sql.
create or replace function public.verwijder_mijn_account() returns void
language plpgsql volatile security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'niet ingelogd'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke execute on function public.verwijder_mijn_account() from anon;
grant execute on function public.verwijder_mijn_account() to authenticated;
