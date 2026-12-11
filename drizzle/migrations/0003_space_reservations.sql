-- Room and laboratory reservations for the ELO portal.
create table public.reservation_spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null check (kind in ('sala','laboratorio')),
  description text,
  location text,
  capacity integer check (capacity is null or capacity > 0),
  rules text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.reservation_spaces enable row level security;
grant select on public.reservation_spaces to anon, authenticated;
grant insert, update, delete on public.reservation_spaces to authenticated;
create policy "public read active reservation spaces" on public.reservation_spaces
  for select to anon using (active);
create policy "staff read reservation spaces" on public.reservation_spaces
  for select to authenticated using (active or (select public.is_staff((select auth.uid()))));
create policy "staff insert reservation spaces" on public.reservation_spaces
  for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "staff update reservation spaces" on public.reservation_spaces
  for update to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "staff delete reservation spaces" on public.reservation_spaces
  for delete to authenticated using ((select public.is_staff((select auth.uid()))));

alter table public.availability_slots
  add column space_id uuid references public.reservation_spaces(id) on delete restrict;
create index availability_slots_space_start on public.availability_slots(space_id, starts_at);
alter table public.bookings add column organization text;
