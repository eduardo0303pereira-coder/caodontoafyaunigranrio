drop policy if exists "public submit" on public.loans;
create policy "public submit" on public.loans for insert to anon, authenticated with check (
  length(trim(name)) between 2 and 120 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 200
  and length(trim(registration)) between 1 and 40 and quantity between 1 and 100
  and coalesce(length(phone),0) <= 40 and coalesce(length(notes),0) <= 2000
  and status = 'solicitado' and picked_up_at is null and returned_at is null);
drop policy if exists "public submit" on public.event_registrations;
create policy "public submit" on public.event_registrations for insert to anon, authenticated with check (
  length(trim(name)) between 2 and 120 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 200
  and length(trim(registration)) between 1 and 40 and coalesce(length(phone),0) <= 40
  and exists (select 1 from public.events e where e.id = event_id and e.published));
drop policy if exists "public submit" on public.league_applications;
create policy "public submit" on public.league_applications for insert to anon, authenticated with check (
  length(trim(name)) between 2 and 120 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 200
  and length(trim(registration)) between 1 and 40 and coalesce(length(phone),0) <= 40
  and coalesce(length(semester),0) <= 40 and coalesce(length(motivation),0) <= 3000
  and exists (select 1 from public.leagues l where l.id = league_id and l.published and l.registrations_open));