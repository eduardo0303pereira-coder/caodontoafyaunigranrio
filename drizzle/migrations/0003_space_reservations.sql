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

alter table public.bookings add column activity text;
alter table public.bookings add column attendees integer check (attendees is null or attendees > 0);

create or replace function public.submit_space_booking(
  _slot_id uuid, _name text, _email text, _registration text, _phone text,
  _organization text, _activity text, _attendees integer, _purpose text
) returns text language plpgsql security definer set search_path = public as $$
declare c text; s public.availability_slots; p public.reservation_spaces;
begin
  if length(trim(coalesce(_name,''))) not between 2 and 120 then raise exception 'Informe seu nome completo'; end if;
  if trim(coalesce(_email,'')) !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Informe um e-mail válido'; end if;
  if length(trim(coalesce(_registration,''))) not between 1 and 40 then raise exception 'Informe sua matrícula'; end if;
  if length(trim(coalesce(_organization,''))) not between 2 and 160 then raise exception 'Informe a liga ou organização responsável'; end if;
  if length(trim(coalesce(_activity,''))) not between 2 and 120 then raise exception 'Informe o tipo de atividade'; end if;
  if _attendees is null or _attendees < 1 then raise exception 'Informe a quantidade de participantes'; end if;
  select * into s from public.availability_slots where id = _slot_id for update;
  if s.id is null or s.space_id is null then raise exception 'Horário não encontrado'; end if;
  select * into p from public.reservation_spaces where id = s.space_id and active;
  if p.id is null then raise exception 'Este espaço não está disponível'; end if;
  if p.capacity is not null and _attendees > p.capacity then raise exception 'A quantidade de participantes ultrapassa a capacidade do espaço'; end if;
  insert into public.bookings(slot_id,name,email,registration,phone,purpose,organization,activity,attendees)
  values (_slot_id,trim(_name),lower(trim(_email)),trim(_registration),nullif(trim(_phone),''),nullif(trim(_purpose),''),trim(_organization),trim(_activity),_attendees)
  returning code into c;
  return c;
end $$;
grant execute on function public.submit_space_booking(uuid,text,text,text,text,text,text,integer,text) to anon, authenticated;

create or replace function public.my_space_bookings(_email text, _registration text)
returns table(code text, space_name text, starts_at timestamptz, ends_at timestamptz, status text, organization text, activity text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select b.code, p.name, s.starts_at, s.ends_at, b.status, coalesce(b.organization,''), coalesce(b.activity,''), b.created_at
  from public.bookings b join public.availability_slots s on s.id=b.slot_id
  join public.reservation_spaces p on p.id=s.space_id
  where b.email=lower(trim(_email)) and b.registration=trim(_registration)
  order by s.starts_at desc
$$;
grant execute on function public.my_space_bookings(text,text) to anon, authenticated;
