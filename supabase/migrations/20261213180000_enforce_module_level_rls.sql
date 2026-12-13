-- ELO security phase 2: enforce module permissions in PostgreSQL/RLS.
-- This migration preserves public submissions while restricting administrative data/actions.
-- CEO identity is fixed to the previously verified account UUID.

create table if not exists public.staff_module_permissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_key text not null check (module_key in (
    'dashboard','agendamentos','materiais','emprestimos','odonto_day',
    'eventos','ligas','inscricoes','editais','diretoria','configuracoes'
  )),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique(user_id,module_key)
);
alter table public.staff_module_permissions enable row level security;

revoke all on public.staff_module_permissions from anon, authenticated;
grant select on public.staff_module_permissions to authenticated;

create or replace function public.is_portal_owner()
returns boolean language sql stable security definer set search_path=public
as $$ select auth.uid()='ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid $$;
revoke execute on function public.is_portal_owner() from public, anon;
grant execute on function public.is_portal_owner() to authenticated;

-- The portal has exactly one administrator: the designated CEO account.
delete from public.user_roles where role='admin' and user_id<>'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid;

create or replace function public.has_module_access(_module text)
returns boolean language sql stable security definer set search_path=public
as $fn$
 select case
   when auth.uid() is null then false
   when public.is_portal_owner() then true
   else exists (
     select 1 from public.user_roles r
     join public.staff_module_permissions p on p.user_id=r.user_id
     where r.user_id=auth.uid() and r.role='editor'::public.app_role
       and p.module_key=_module
   )
 end
$fn$;
revoke execute on function public.has_module_access(text) from public, anon;
grant execute on function public.has_module_access(text) to authenticated;

create or replace function public.my_module_permissions()
returns text[] language sql stable security definer set search_path=public
as $$
 select case when public.is_portal_owner() then
   array['dashboard','agendamentos','materiais','emprestimos','odonto_day','eventos','ligas','inscricoes','editais','diretoria','configuracoes']::text[]
 else coalesce(array_agg(p.module_key order by p.module_key),'{}'::text[])
 end
 from public.staff_module_permissions p
 where p.user_id=auth.uid()
$$;
revoke execute on function public.my_module_permissions() from public, anon;
grant execute on function public.my_module_permissions() to authenticated;

-- Self-contained CEO-only staff management RPCs.
create or replace function public.list_staff_access()
returns table(role_id uuid,user_id uuid,email text,role public.app_role,permissions text[],created_at timestamptz)
language plpgsql stable security definer set search_path=public
as $fn$
begin
 if not public.is_portal_owner() then raise exception 'Somente a conta CEO pode consultar os acessos.'; end if;
 return query
 select r.id,r.user_id,u.email::text,r.role,
  coalesce(array_agg(p.module_key order by p.module_key) filter(where p.module_key is not null),'{}'::text[]),
  r.created_at
 from public.user_roles r join auth.users u on u.id=r.user_id
 left join public.staff_module_permissions p on p.user_id=r.user_id
 group by r.id,r.user_id,u.email,r.role,r.created_at
 order by r.created_at;
end;
$fn$;

create or replace function public.grant_staff_access(_email text,_permissions text[])
returns void language plpgsql security definer set search_path=public
as $fn$
declare target_user_id uuid;
allowed_modules text[]:=array['dashboard','agendamentos','materiais','emprestimos','odonto_day','eventos','ligas','inscricoes','editais','diretoria','configuracoes'];
begin
 if not public.is_portal_owner() then raise exception 'Somente a conta CEO pode conceder acessos.'; end if;
 if coalesce(trim(_email),'')='' then raise exception 'Informe o e-mail da conta.'; end if;
 if exists(select 1 from unnest(coalesce(_permissions,'{}'::text[])) x(module_key) where not(x.module_key=any(allowed_modules))) then
  raise exception 'Uma ou mais áreas selecionadas são inválidas.';
 end if;
 select id into target_user_id from auth.users where lower(email)=lower(trim(_email));
 if target_user_id is null then raise exception 'Conta não encontrada.'; end if;
 if target_user_id='ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then raise exception 'A conta CEO não pode ser alterada por este formulário.'; end if;
 insert into public.user_roles(user_id,role) values(target_user_id,'editor') on conflict(user_id,role) do nothing;
 delete from public.staff_module_permissions where user_id=target_user_id;
 insert into public.staff_module_permissions(user_id,module_key,created_by)
 select target_user_id,x.module_key,auth.uid()
 from unnest(coalesce(_permissions,'{}'::text[])) x(module_key)
 on conflict(user_id,module_key) do nothing;
end;
$fn$;

create or replace function public.revoke_staff_access(_user_id uuid)
returns void language plpgsql security definer set search_path=public
as $fn$
begin
 if not public.is_portal_owner() then raise exception 'Somente a conta CEO pode remover acessos.'; end if;
 if _user_id='ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then raise exception 'A conta CEO não pode perder o próprio acesso.'; end if;
 delete from public.staff_module_permissions where user_id=_user_id;
 delete from public.user_roles where user_id=_user_id and role='editor';
end;
$fn$;

revoke execute on function public.list_staff_access() from public,anon;
revoke execute on function public.grant_staff_access(text,text[]) from public,anon;
revoke execute on function public.revoke_staff_access(uuid) from public,anon;
grant execute on function public.list_staff_access() to authenticated;
grant execute on function public.grant_staff_access(text,text[]) to authenticated;
grant execute on function public.revoke_staff_access(uuid) to authenticated;

-- Remove every old permissive policy on the affected application tables.
do $$
declare t text; pol record;
begin
 foreach t in array array[
  'site_content','admin_logs','board_members','availability_slots','bookings',
  'material_categories','materials','loans','events','event_registrations',
  'leagues','league_applications','posts','reservation_spaces',
  'material_requests','material_request_items'
 ] loop
  for pol in select policyname from pg_policies where schemaname='public' and tablename=t loop
   execute format('drop policy if exists %I on public.%I',pol.policyname,t);
  end loop;
 end loop;
end $$;

-- Ensure grants do not bypass the policies below.
revoke all on public.site_content, public.admin_logs, public.board_members,
 public.availability_slots, public.bookings, public.material_categories,
 public.materials, public.loans, public.events, public.event_registrations,
 public.leagues, public.league_applications, public.posts, public.reservation_spaces,
 public.material_requests, public.material_request_items from anon, authenticated;

grant select on public.site_content, public.board_members,
 public.material_categories, public.materials, public.events, public.leagues, public.posts,
 public.reservation_spaces to anon, authenticated;
grant select on public.availability_slots to authenticated;
revoke select on public.availability_slots from anon;
grant select (id,service,starts_at,ends_at,capacity,booked_count,blocked,public_note,space_id,created_at)
 on public.availability_slots to anon;
grant insert, update, delete on public.site_content, public.board_members,
 public.availability_slots, public.material_categories, public.materials,
 public.events, public.leagues, public.posts, public.reservation_spaces to authenticated;
grant select, update, delete on public.bookings, public.loans,
 public.event_registrations, public.league_applications,
 public.material_requests, public.material_request_items, public.admin_logs to authenticated;
grant insert on public.loans, public.event_registrations, public.league_applications to anon, authenticated;
grant insert on public.admin_logs to authenticated;

-- Publicly visible content and inventory.
create policy site_content_public_read on public.site_content
 for select to anon,authenticated using(true);
create policy site_content_owner_write on public.site_content
 for all to authenticated using(public.has_module_access('configuracoes'))
 with check(public.has_module_access('configuracoes'));

create policy board_members_public_read on public.board_members
 for select to anon,authenticated using(true);
create policy board_members_staff_write on public.board_members
 for all to authenticated using(public.has_module_access('diretoria'))
 with check(public.has_module_access('diretoria'));

create policy slots_public_read on public.availability_slots
 for select to anon using(true);
create policy slots_staff_read on public.availability_slots
 for select to authenticated using(public.has_module_access('agendamentos'));
create policy slots_staff_write on public.availability_slots
 for all to authenticated using(public.has_module_access('agendamentos'))
 with check(public.has_module_access('agendamentos'));

create policy material_categories_public_read on public.material_categories
 for select to anon,authenticated using(true);
create policy material_categories_staff_write on public.material_categories
 for all to authenticated using(public.has_module_access('materiais'))
 with check(public.has_module_access('materiais'));

create policy materials_public_read on public.materials
 for select to anon,authenticated using(true);
create policy materials_staff_write on public.materials
 for all to authenticated using(public.has_module_access('materiais'))
 with check(public.has_module_access('materiais'));

create policy reservation_spaces_public_read on public.reservation_spaces
 for select to anon using(active);
create policy reservation_spaces_auth_read on public.reservation_spaces
 for select to authenticated using(active or public.has_module_access('agendamentos'));
create policy reservation_spaces_staff_write on public.reservation_spaces
 for all to authenticated using(public.has_module_access('agendamentos'))
 with check(public.has_module_access('agendamentos'));

create policy events_public_read on public.events
 for select to anon,authenticated using(published);
create policy events_staff_read on public.events
 for select to authenticated using(
   (kind='odonto_day' and public.has_module_access('odonto_day'))
   or (kind<>'odonto_day' and public.has_module_access('eventos'))
 );
create policy events_staff_insert on public.events
 for insert to authenticated with check(
   (kind='odonto_day' and public.has_module_access('odonto_day'))
   or (kind<>'odonto_day' and public.has_module_access('eventos'))
 );
create policy events_staff_update on public.events
 for update to authenticated using(
   (kind='odonto_day' and public.has_module_access('odonto_day'))
   or (kind<>'odonto_day' and public.has_module_access('eventos'))
 ) with check(
   (kind='odonto_day' and public.has_module_access('odonto_day'))
   or (kind<>'odonto_day' and public.has_module_access('eventos'))
 );
create policy events_staff_delete on public.events
 for delete to authenticated using(
   (kind='odonto_day' and public.has_module_access('odonto_day'))
   or (kind<>'odonto_day' and public.has_module_access('eventos'))
 );

create policy leagues_public_read on public.leagues
 for select to anon,authenticated using(published);
create policy leagues_staff_read on public.leagues
 for select to authenticated using(public.has_module_access('ligas'));
create policy leagues_staff_write on public.leagues
 for all to authenticated using(public.has_module_access('ligas'))
 with check(public.has_module_access('ligas'));

create policy posts_public_read on public.posts
 for select to anon,authenticated using(published);
create policy posts_staff_write on public.posts
 for all to authenticated using(public.has_module_access('editais'))
 with check(public.has_module_access('editais'));

-- Personal submissions: public can submit, only the correct module team can review/manage.
create policy bookings_staff_read on public.bookings
 for select to authenticated using(public.has_module_access('agendamentos'));
create policy bookings_staff_update on public.bookings
 for update to authenticated using(public.has_module_access('agendamentos'))
 with check(public.has_module_access('agendamentos'));
create policy bookings_staff_delete on public.bookings
 for delete to authenticated using(public.has_module_access('agendamentos'));

create policy loans_public_submit on public.loans
 for insert to anon,authenticated with check(
   length(trim(name)) between 2 and 120
   and email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
   and length(email)<=200 and length(trim(registration)) between 1 and 40
   and quantity between 1 and 100 and status='solicitado'
   and picked_up_at is null and returned_at is null
 );
create policy loans_staff_read on public.loans
 for select to authenticated using(public.has_module_access('emprestimos'));
create policy loans_staff_update on public.loans
 for update to authenticated using(public.has_module_access('emprestimos'))
 with check(public.has_module_access('emprestimos'));
create policy loans_staff_delete on public.loans
 for delete to authenticated using(public.has_module_access('emprestimos'));

create policy event_registrations_public_submit on public.event_registrations
 for insert to anon,authenticated with check(
   length(trim(name)) between 2 and 120
   and email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
   and length(email)<=200 and length(trim(registration)) between 1 and 40
   and exists(select 1 from public.events e where e.id=event_id and e.published and e.registrations_open)
 );
create policy event_registrations_staff_read on public.event_registrations
 for select to authenticated using(exists(
   select 1 from public.events e where e.id=event_id and
   ((e.kind='odonto_day' and public.has_module_access('odonto_day'))
    or (e.kind<>'odonto_day' and public.has_module_access('eventos')))
 ));
create policy event_registrations_staff_update on public.event_registrations
 for update to authenticated using(exists(
   select 1 from public.events e where e.id=event_id and
   ((e.kind='odonto_day' and public.has_module_access('odonto_day'))
    or (e.kind<>'odonto_day' and public.has_module_access('eventos')))
 )) with check(exists(
   select 1 from public.events e where e.id=event_id and
   ((e.kind='odonto_day' and public.has_module_access('odonto_day'))
    or (e.kind<>'odonto_day' and public.has_module_access('eventos')))
 ));
create policy event_registrations_staff_delete on public.event_registrations
 for delete to authenticated using(exists(
   select 1 from public.events e where e.id=event_id and
   ((e.kind='odonto_day' and public.has_module_access('odonto_day'))
    or (e.kind<>'odonto_day' and public.has_module_access('eventos')))
 ));

create policy league_applications_public_submit on public.league_applications
 for insert to anon,authenticated with check(
   length(trim(name)) between 2 and 120
   and email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
   and length(email)<=200 and length(trim(registration)) between 1 and 40
   and exists(select 1 from public.leagues l where l.id=league_id and l.published and l.registrations_open)
 );
create policy league_applications_staff_read on public.league_applications
 for select to authenticated using(public.has_module_access('ligas'));
create policy league_applications_staff_update on public.league_applications
 for update to authenticated using(public.has_module_access('ligas'))
 with check(public.has_module_access('ligas'));
create policy league_applications_staff_delete on public.league_applications
 for delete to authenticated using(public.has_module_access('ligas'));

create policy material_requests_staff_read on public.material_requests
 for select to authenticated using(public.has_module_access('materiais'));
create policy material_requests_staff_update on public.material_requests
 for update to authenticated using(public.has_module_access('materiais'))
 with check(public.has_module_access('materiais'));
create policy material_requests_staff_delete on public.material_requests
 for delete to authenticated using(public.has_module_access('materiais'));
create policy material_request_items_staff_read on public.material_request_items
 for select to authenticated using(public.has_module_access('materiais'));
create policy material_request_items_staff_update on public.material_request_items
 for update to authenticated using(public.has_module_access('materiais'))
 with check(public.has_module_access('materiais'));
create policy material_request_items_staff_delete on public.material_request_items
 for delete to authenticated using(public.has_module_access('materiais'));

create policy admin_logs_staff_read on public.admin_logs
 for select to authenticated using(public.has_module_access('dashboard'));
create policy admin_logs_staff_insert on public.admin_logs
 for insert to authenticated with check(
   user_id=auth.uid() and public.is_staff(auth.uid())
 );

-- Student proof files are private; the public may upload only a generated proof object.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('student-proofs','student-proofs',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "student proofs upload" on storage.objects;
drop policy if exists "student proofs staff read" on storage.objects;
drop policy if exists "student proofs staff delete" on storage.objects;
drop policy if exists "student proofs module read" on storage.objects;
drop policy if exists "student proofs module delete" on storage.objects;
create policy "student proofs upload" on storage.objects
 for insert to anon,authenticated with check(
  bucket_id='student-proofs'
  and (storage.foldername(name))[1]='proofs'
  and name ~ '^proofs/[0-9a-fA-F-]{36}[.](jpg|jpeg|png|webp|pdf)$'
);
create policy "student proofs module read" on storage.objects
 for select to authenticated using(
  bucket_id='student-proofs' and public.has_module_access('materiais')
);
create policy "student proofs module delete" on storage.objects
 for delete to authenticated using(
  bucket_id='student-proofs' and public.has_module_access('materiais')
);

drop policy if exists "media read" on storage.objects;
drop policy if exists "media staff read" on storage.objects;
drop policy if exists "media staff insert" on storage.objects;
drop policy if exists "media staff update" on storage.objects;
drop policy if exists "media staff delete" on storage.objects;
drop policy if exists "media public read" on storage.objects;
drop policy if exists "media authorized upload" on storage.objects;
drop policy if exists "media authorized update" on storage.objects;
drop policy if exists "media authorized delete" on storage.objects;
create policy "media public read" on storage.objects
 for select to anon,authenticated using(bucket_id='media');
create policy "media authorized upload" on storage.objects
 for insert to authenticated with check(
  bucket_id='media' and (
   public.has_module_access('editais')
   or public.has_module_access('eventos')
   or public.has_module_access('odonto_day')
   or public.has_module_access('materiais')
   or public.has_module_access('diretoria')
   or public.has_module_access('configuracoes')
  )
);
create policy "media authorized update" on storage.objects
 for update to authenticated using(
  bucket_id='media' and (
   public.has_module_access('editais') or public.has_module_access('eventos')
   or public.has_module_access('odonto_day') or public.has_module_access('materiais')
   or public.has_module_access('diretoria') or public.has_module_access('configuracoes')
  )
) with check(
  bucket_id='media' and (
   public.has_module_access('editais') or public.has_module_access('eventos')
   or public.has_module_access('odonto_day') or public.has_module_access('materiais')
   or public.has_module_access('diretoria') or public.has_module_access('configuracoes')
  )
);
create policy "media authorized delete" on storage.objects
 for delete to authenticated using(
  bucket_id='media' and (
   public.has_module_access('editais') or public.has_module_access('eventos')
   or public.has_module_access('odonto_day') or public.has_module_access('materiais')
   or public.has_module_access('diretoria') or public.has_module_access('configuracoes')
  )
);

-- Dashboard aggregate data is restricted to the dashboard module.
create or replace function public.dashboard_stats()
returns json language plpgsql stable security definer set search_path=public
as $$
begin
 if not public.has_module_access('dashboard') then raise exception 'Sem permissão para o painel.'; end if;
 return json_build_object(
  'bookings_total',(select count(*) from public.bookings),
  'bookings_pending',(select count(*) from public.bookings where status='pendente'),
  'loans_pending',(select count(*) from public.loans where status='solicitado'),
  'loans_active',(select count(*) from public.loans where status='ativo'),
  'loans_late',(select count(*) from public.loans where status='ativo' and due_date<current_date),
  'materials_available',(select coalesce(sum(quantity_available),0) from public.materials where not unavailable),
  'event_regs',(select count(*) from public.event_registrations where status<>'cancelada'),
  'events_published',(select count(*) from public.events where published),
  'league_apps',(select count(*) from public.league_applications)
 );
end $$;
revoke execute on function public.dashboard_stats() from public,anon;
grant execute on function public.dashboard_stats() to authenticated;

-- Role listing and staff management remain CEO-only.
revoke execute on function public.list_staff_access() from public,anon;
revoke execute on function public.grant_staff_access(text,text[]) from public,anon;
revoke execute on function public.revoke_staff_access(uuid) from public,anon;
grant execute on function public.list_staff_access() to authenticated;
grant execute on function public.grant_staff_access(text,text[]) to authenticated;
grant execute on function public.revoke_staff_access(uuid) to authenticated;
