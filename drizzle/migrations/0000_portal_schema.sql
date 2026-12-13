
create type public.app_role as enum ('admin','editor');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
alter table public.user_roles enable row level security;
grant select on public.user_roles to authenticated;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $
 select case when _user_id=auth.uid() then exists(select 1 from public.user_roles where user_id=_user_id and role=_role)
 when auth.uid()='ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then exists(select 1 from public.user_roles where user_id=_user_id and role=_role)
 else false end
$;
create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $
 select case when _user_id=auth.uid() then exists(select 1 from public.user_roles where user_id=_user_id)
 when auth.uid()='ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then exists(select 1 from public.user_roles where user_id=_user_id)
 else false end
$;
create table if not exists public.staff_module_permissions (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 module_key text not null check(module_key in ('dashboard','agendamentos','materiais','emprestimos','odonto_day','eventos','ligas','inscricoes','editais','diretoria','configuracoes')),
 created_by uuid not null references auth.users(id), created_at timestamptz not null default now(), unique(user_id,module_key)
);
alter table public.staff_module_permissions enable row level security;
revoke all on public.staff_module_permissions from anon,authenticated;
create or replace function public.has_module_access(_module text)
returns boolean language sql stable security definer set search_path=public as $
 select case when auth.uid()='ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then true
 else exists(select 1 from public.user_roles r join public.staff_module_permissions p on p.user_id=r.user_id
 where r.user_id=auth.uid() and r.role='editor'::public.app_role and p.module_key=_module) end
$;
revoke execute on function public.has_module_access(text) from public,anon;
grant execute on function public.has_module_access(text) to authenticated;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.is_staff(uuid) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.is_staff(uuid) to authenticated, service_role;

create policy "roles read" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.grant_role_by_email(_email text, _role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if auth.uid() is null or auth.uid() <> 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then
    raise exception 'Somente o CEO pode conceder acessos.';
  end if;
  if _role = 'admin' then raise exception 'Nao e permitido criar outro administrador por esta funcao.'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(_email));
  if uid is null then raise exception 'Nenhuma conta encontrada com este e-mail. A pessoa precisa criar a conta primeiro.'; end if;
  insert into public.user_roles(user_id, role) values (uid, _role) on conflict do nothing;
end $$;
create or replace function public.list_staff()
returns table(role_id uuid, user_id uuid, email text, role public.app_role, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Sem permissão'; end if;
  return query select r.id, r.user_id, u.email::text, r.role, r.created_at
    from public.user_roles r join auth.users u on u.id = r.user_id order by r.created_at;
end $$;
revoke execute on function public.grant_role_by_email(text, public.app_role) from public, anon;
revoke execute on function public.list_staff() from public, anon;
grant execute on function public.grant_role_by_email(text, public.app_role) to authenticated;
grant execute on function public.list_staff() to authenticated;

create table public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid(),
  user_email text,
  action text not null,
  entity text not null,
  details text,
  created_at timestamptz not null default now()
);
alter table public.admin_logs enable row level security;
grant select, insert on public.admin_logs to authenticated;
create policy "logs read" on public.admin_logs for select to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "logs insert" on public.admin_logs for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create index on public.admin_logs (created_at desc);

create table public.site_content (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
create policy "content public" on public.site_content for select to anon, authenticated using (true);
create policy "content ins" on public.site_content for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "content upd" on public.site_content for update to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "content del" on public.site_content for delete to authenticated using ((select public.is_staff((select auth.uid()))));

create table public.board_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position text not null,
  photo_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  service text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity int not null default 1 check (capacity > 0),
  booked_count int not null default 0,
  blocked boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);
create index on public.availability_slots (starts_at);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default upper(substr(md5(random()::text), 1, 8)),
  slot_id uuid not null references public.availability_slots(id) on delete cascade,
  name text not null,
  email text not null,
  registration text not null,
  phone text,
  purpose text,
  status text not null default 'pendente' check (status in ('pendente','confirmado','rejeitado','cancelado')),
  created_at timestamptz not null default now()
);
create index on public.bookings (slot_id);
create index on public.bookings (created_at desc);

create table public.material_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table public.materials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category_id uuid references public.material_categories(id) on delete set null,
  photo_url text,
  quantity_total int not null default 0 check (quantity_total >= 0),
  quantity_available int not null default 0 check (quantity_available >= 0),
  conditions text,
  unavailable boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.materials (category_id);

create table public.loans (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.materials(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  name text not null,
  email text not null,
  registration text not null,
  phone text,
  notes text,
  status text not null default 'solicitado' check (status in ('solicitado','ativo','devolvido','rejeitado')),
  due_date date,
  picked_up_at timestamptz,
  returned_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.loans (material_id);
create index on public.loans (created_at desc);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'evento' check (kind in ('evento','odonto_day')),
  title text not null,
  edition text,
  cover_url text,
  description text,
  speaker text,
  starts_at timestamptz,
  ends_at timestamptz,
  location text,
  capacity int check (capacity is null or capacity > 0),
  registered_count int not null default 0,
  registration_deadline timestamptz,
  registrations_open boolean not null default true,
  published boolean not null default false,
  certificate_info text,
  schedule jsonb not null default '[]'::jsonb,
  speakers jsonb not null default '[]'::jsonb,
  sponsors jsonb not null default '[]'::jsonb,
  gallery jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.events (kind, starts_at);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  email text not null,
  registration text not null,
  phone text,
  status text not null default 'confirmada' check (status in ('confirmada','cancelada','presente')),
  created_at timestamptz not null default now()
);
create unique index event_reg_unique on public.event_registrations (event_id, lower(email));
create unique index event_reg_unique_mat on public.event_registrations (event_id, lower(registration));

create table public.leagues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  area text,
  description text,
  objectives text,
  members text,
  selection_info text,
  edital_url text,
  vacancies int check (vacancies is null or vacancies > 0),
  registrations_open boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.league_applications (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references public.leagues(id) on delete cascade,
  name text not null,
  email text not null,
  registration text not null,
  phone text,
  semester text,
  motivation text,
  status text not null default 'inscrito' check (status in ('inscrito','aprovado','reprovado')),
  created_at timestamptz not null default now()
);
create unique index league_app_unique on public.league_applications (league_id, lower(email));

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'Comunicado',
  title text not null,
  body text,
  attachment_url text,
  image_url text,
  link_url text,
  deadline date,
  published boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index on public.posts (published_at desc);

alter table public.board_members enable row level security;
alter table public.availability_slots enable row level security;
alter table public.bookings enable row level security;
alter table public.material_categories enable row level security;
alter table public.materials enable row level security;
alter table public.loans enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.leagues enable row level security;
alter table public.league_applications enable row level security;
alter table public.posts enable row level security;

grant select on public.board_members, public.availability_slots, public.material_categories, public.materials, public.events, public.leagues, public.posts to anon, authenticated;
grant insert, update, delete on public.board_members, public.availability_slots, public.material_categories, public.materials, public.events, public.leagues, public.posts to authenticated;
grant select, update, delete on public.bookings, public.loans, public.event_registrations, public.league_applications to authenticated;
grant insert on public.loans, public.event_registrations, public.league_applications to anon, authenticated;

create policy "anon read" on public.board_members for select to anon using (true);
create policy "auth read" on public.board_members for select to authenticated using (true);
create policy "anon read" on public.availability_slots for select to anon using (true);
create policy "auth read" on public.availability_slots for select to authenticated using (true);
create policy "anon read" on public.material_categories for select to anon using (true);
create policy "auth read" on public.material_categories for select to authenticated using (true);
create policy "anon read" on public.materials for select to anon using (true);
create policy "auth read" on public.materials for select to authenticated using (true);
create policy "anon read" on public.events for select to anon using (published);
create policy "auth read" on public.events for select to authenticated using (published or (select public.is_staff((select auth.uid()))));
create policy "anon read" on public.leagues for select to anon using (published);
create policy "auth read" on public.leagues for select to authenticated using (published or (select public.is_staff((select auth.uid()))));
create policy "anon read" on public.posts for select to anon using (published);
create policy "auth read" on public.posts for select to authenticated using (published or (select public.is_staff((select auth.uid()))));

do $
declare item record;
begin
 for item in select * from (values ('board_members','diretoria'),('availability_slots','agendamentos'),('material_categories','materiais'),('materials','materiais'),('events','eventos'),('leagues','ligas'),('posts','editais')) x(tbl,mod) loop
  execute format('create policy "staff ins" on public.%I for insert to authenticated with check (public.has_module_access(%L))',item.tbl,item.mod);
  execute format('create policy "staff upd" on public.%I for update to authenticated using (public.has_module_access(%L)) with check (public.has_module_access(%L))',item.tbl,item.mod,item.mod);
  execute format('create policy "staff del" on public.%I for delete to authenticated using (public.has_module_access(%L))',item.tbl,item.mod);
 end loop;
 for item in select * from (values ('bookings','agendamentos'),('loans','emprestimos'),('event_registrations','eventos'),('league_applications','ligas')) x(tbl,mod) loop
  execute format('create policy "staff read" on public.%I for select to authenticated using (public.has_module_access(%L))',item.tbl,item.mod);
  execute format('create policy "staff upd" on public.%I for update to authenticated using (public.has_module_access(%L)) with check (public.has_module_access(%L))',item.tbl,item.mod,item.mod);
  execute format('create policy "staff del" on public.%I for delete to authenticated using (public.has_module_access(%L))',item.tbl,item.mod);
 end loop;
 foreach item.tbl in array array['loans','event_registrations','league_applications'] loop
  execute format('create policy "public submit" on public.%I for insert to anon,authenticated with check (true)',item.tbl);
 end loop;
end $;

create or replace function public.bookings_sync()
returns trigger language plpgsql security definer set search_path = public as $$
declare s public.availability_slots;
begin
  if tg_op = 'INSERT' then
    select * into s from public.availability_slots where id = new.slot_id for update;
    if s.id is null then raise exception 'Horário não encontrado'; end if;
    if s.blocked then raise exception 'Este horário está bloqueado'; end if;
    if s.starts_at < now() then raise exception 'Este horário já passou'; end if;
    if s.booked_count >= s.capacity then raise exception 'Este horário já está ocupado'; end if;
    update public.availability_slots set booked_count = booked_count + 1 where id = s.id;
  elsif tg_op = 'UPDATE' then
    if old.status not in ('rejeitado','cancelado') and new.status in ('rejeitado','cancelado') then
      update public.availability_slots set booked_count = greatest(booked_count - 1, 0) where id = new.slot_id;
    elsif old.status in ('rejeitado','cancelado') and new.status not in ('rejeitado','cancelado') then
      select * into s from public.availability_slots where id = new.slot_id for update;
      if s.booked_count >= s.capacity then raise exception 'Este horário já está ocupado'; end if;
      update public.availability_slots set booked_count = booked_count + 1 where id = new.slot_id;
    end if;
  elsif tg_op = 'DELETE' then
    if old.status not in ('rejeitado','cancelado') then
      update public.availability_slots set booked_count = greatest(booked_count - 1, 0) where id = old.slot_id;
    end if;
    return old;
  end if;
  return new;
end $$;
create trigger bookings_sync before insert or update of status or delete on public.bookings
  for each row execute function public.bookings_sync();

create or replace function public.submit_booking(_slot_id uuid, _name text, _email text, _registration text, _phone text, _purpose text)
returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if coalesce(trim(_name),'') = '' or coalesce(trim(_email),'') = '' or coalesce(trim(_registration),'') = '' then
    raise exception 'Preencha nome, e-mail e matrícula';
  end if;
  insert into public.bookings(slot_id, name, email, registration, phone, purpose)
    values (_slot_id, trim(_name), lower(trim(_email)), trim(_registration), nullif(trim(_phone),''), nullif(trim(_purpose),''))
    returning code into c;
  return c;
end $$;

create or replace function public.my_bookings(_email text, _registration text)
returns table(code text, service text, starts_at timestamptz, ends_at timestamptz, status text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select b.code, s.service, s.starts_at, s.ends_at, b.status, b.created_at
  from public.bookings b join public.availability_slots s on s.id = b.slot_id
  where b.email = lower(trim(_email)) and b.registration = trim(_registration)
  order by s.starts_at desc
$$;

create or replace function public.cancel_booking(_code text, _email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.bookings set status = 'cancelado'
   where code = upper(trim(_code)) and email = lower(trim(_email)) and status in ('pendente','confirmado');
  if not found then raise exception 'Agendamento não encontrado ou já encerrado'; end if;
end $$;
grant execute on function public.submit_booking(uuid,text,text,text,text,text) to anon, authenticated;
grant execute on function public.my_bookings(text,text) to anon, authenticated;
grant execute on function public.cancel_booking(text,text) to anon, authenticated;

create or replace function public.loans_sync()
returns trigger language plpgsql security definer set search_path = public as $$
declare m public.materials;
begin
  if tg_op = 'INSERT' then
    select * into m from public.materials where id = new.material_id for update;
    if m.id is null then raise exception 'Material não encontrado'; end if;
    if not public.is_staff(auth.uid()) then
      new.status := 'solicitado';
      new.picked_up_at := null; new.returned_at := null;
    end if;
    if m.unavailable then raise exception 'Material indisponível'; end if;
    if new.quantity > m.quantity_available then raise exception 'Quantidade solicitada acima da disponível (%).', m.quantity_available; end if;
    if new.status = 'ativo' then
      update public.materials set quantity_available = quantity_available - new.quantity where id = m.id;
      new.picked_up_at := coalesce(new.picked_up_at, now());
    end if;
  elsif tg_op = 'UPDATE' then
    if old.status <> 'ativo' and new.status = 'ativo' then
      select * into m from public.materials where id = new.material_id for update;
      if new.quantity > m.quantity_available then raise exception 'Estoque insuficiente (disponível: %).', m.quantity_available; end if;
      update public.materials set quantity_available = quantity_available - new.quantity where id = m.id;
      new.picked_up_at := coalesce(new.picked_up_at, now());
    elsif old.status = 'ativo' and new.status <> 'ativo' then
      update public.materials set quantity_available = least(quantity_available + old.quantity, quantity_total) where id = old.material_id;
      if new.status = 'devolvido' then new.returned_at := coalesce(new.returned_at, now()); end if;
    end if;
  elsif tg_op = 'DELETE' then
    if old.status = 'ativo' then
      update public.materials set quantity_available = least(quantity_available + old.quantity, quantity_total) where id = old.material_id;
    end if;
    return old;
  end if;
  return new;
end $$;
create trigger loans_sync before insert or update or delete on public.loans
  for each row execute function public.loans_sync();

create or replace function public.event_reg_sync()
returns trigger language plpgsql security definer set search_path = public as $$
declare e public.events;
begin
  if tg_op = 'INSERT' then
    select * into e from public.events where id = new.event_id for update;
    if e.id is null or not e.published then raise exception 'Evento não encontrado'; end if;
    new.status := 'confirmada';
    new.email := lower(trim(new.email));
    if not e.registrations_open then raise exception 'As inscrições estão encerradas'; end if;
    if e.registration_deadline is not null and now() > e.registration_deadline then raise exception 'O prazo de inscrição terminou'; end if;
    if e.capacity is not null and e.registered_count >= e.capacity then raise exception 'As vagas estão esgotadas'; end if;
    update public.events set registered_count = registered_count + 1 where id = e.id;
  elsif tg_op = 'UPDATE' then
    if old.status <> 'cancelada' and new.status = 'cancelada' then
      update public.events set registered_count = greatest(registered_count - 1, 0) where id = new.event_id;
    elsif old.status = 'cancelada' and new.status <> 'cancelada' then
      update public.events set registered_count = registered_count + 1 where id = new.event_id;
    end if;
  elsif tg_op = 'DELETE' then
    if old.status <> 'cancelada' then
      update public.events set registered_count = greatest(registered_count - 1, 0) where id = old.event_id;
    end if;
    return old;
  end if;
  return new;
end $$;
create trigger event_reg_sync before insert or update of status or delete on public.event_registrations
  for each row execute function public.event_reg_sync();

create or replace function public.league_app_check()
returns trigger language plpgsql security definer set search_path = public as $$
declare l public.leagues; n int;
begin
  select * into l from public.leagues where id = new.league_id;
  if l.id is null or not l.published then raise exception 'Liga não encontrada'; end if;
  if not l.registrations_open then raise exception 'As inscrições para esta liga estão encerradas'; end if;
  new.email := lower(trim(new.email));
  new.status := 'inscrito';
  return new;
end $$;
create trigger league_app_check before insert on public.league_applications
  for each row execute function public.league_app_check();

create or replace function public.dashboard_stats()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff(auth.uid()) then raise exception 'Sem permissão'; end if;
  return json_build_object(
    'bookings_total', (select count(*) from public.bookings),
    'bookings_pending', (select count(*) from public.bookings where status = 'pendente'),
    'loans_pending', (select count(*) from public.loans where status = 'solicitado'),
    'loans_active', (select count(*) from public.loans where status = 'ativo'),
    'loans_late', (select count(*) from public.loans where status = 'ativo' and due_date < current_date),
    'materials_available', (select coalesce(sum(quantity_available),0) from public.materials where not unavailable),
    'event_regs', (select count(*) from public.event_registrations where status <> 'cancelada'),
    'events_published', (select count(*) from public.events where published),
    'league_apps', (select count(*) from public.league_applications)
  );
end $$;
revoke execute on function public.dashboard_stats() from public, anon;
grant execute on function public.dashboard_stats() to authenticated;

create policy "media read" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
create policy "media staff insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.is_staff((select auth.uid()))));
create policy "media staff update" on storage.objects for update to authenticated using (bucket_id = 'media' and (select public.is_staff((select auth.uid()))));
create policy "media staff delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.is_staff((select auth.uid()))));
