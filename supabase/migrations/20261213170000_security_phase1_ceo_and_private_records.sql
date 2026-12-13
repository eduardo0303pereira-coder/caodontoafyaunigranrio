-- ELO security phase 1: lock role assignment and private record access.
-- The migration stops if the established CEO admin role is missing.

do $$
begin
  if not exists (
    select 1 from public.user_roles
    where user_id = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid
      and role = 'admin'
  ) then
    raise exception 'CEO admin role was not found. Verify the CEO account before applying this migration.';
  end if;
end $$;

-- Remove automatic first-admin paths.
drop trigger if exists on_auth_user_created_first_admin on auth.users;
drop trigger if exists on_auth_user_created_grant_admin on auth.users;
drop function if exists public.handle_first_admin();

-- Role data is private. Users can read their own role; only the CEO can list everyone.
drop policy if exists "roles read" on public.user_roles;
drop policy if exists "roles insert" on public.user_roles;
drop policy if exists "roles delete" on public.user_roles;
drop policy if exists "CEO alone assigns roles" on public.user_roles;
drop policy if exists "CEO alone revokes roles" on public.user_roles;
create policy "users read own role or CEO reads all"
on public.user_roles for select to authenticated
using (user_id = auth.uid() or public.is_portal_owner());

revoke insert, update, delete on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

-- Prevent any non-CEO account from acquiring the admin role, including through RPCs.
create or replace function public.prevent_non_owner_admin()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.role = 'admin'
     and new.user_id <> 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then
    raise exception 'Somente o CEO pode atribuir a funcao de administrador.';
  end if;
  return new;
end;
$$;
drop trigger if exists prevent_non_owner_admin on public.user_roles;
create trigger prevent_non_owner_admin
before insert or update of role, user_id on public.user_roles
for each row execute function public.prevent_non_owner_admin();

-- Only the CEO can grant roles through the legacy RPC.
create or replace function public.grant_role_by_email(_email text, _role public.app_role)
returns void language plpgsql security definer set search_path = public
as $$
declare target_uid uuid;
begin
  if not public.is_portal_owner() then
    raise exception 'Somente o CEO pode conceder acessos.';
  end if;
  if _role = 'admin' then
    raise exception 'A administracao principal e protegida; nao conceda outro administrador por esta funcao.';
  end if;
  select id into target_uid from auth.users
  where lower(email) = lower(trim(_email));
  if target_uid is null then raise exception 'Conta nao encontrada.'; end if;
  if target_uid = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then
    raise exception 'A conta CEO nao pode ser alterada.';
  end if;
  insert into public.user_roles(user_id, role)
  values (target_uid, _role)
  on conflict (user_id, role) do nothing;
end;
$$;
revoke execute on function public.grant_role_by_email(text, public.app_role) from public, anon;
grant execute on function public.grant_role_by_email(text, public.app_role) to authenticated;

-- Private submissions are readable only by authorized staff.
drop policy if exists "staff read" on public.bookings;
drop policy if exists "staff read" on public.loans;
drop policy if exists "staff read" on public.event_registrations;
drop policy if exists "staff read" on public.league_applications;
create policy "staff read bookings" on public.bookings
for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff read loans" on public.loans
for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff read event registrations" on public.event_registrations
for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff read league applications" on public.league_applications
for select to authenticated using (public.is_staff(auth.uid()));
revoke select on public.bookings, public.loans, public.event_registrations, public.league_applications from anon;

-- Prevent a signed-in applicant from changing their own decision/status.
create or replace function public.prevent_self_status_change()
returns trigger language plpgsql security definer set search_path = public
as $$
declare caller_email text;
begin
  caller_email := lower(coalesce(auth.jwt() ->> 'email', ''));
  if caller_email <> ''
     and caller_email = lower(coalesce(old.email, ''))
     and new.status is distinct from old.status then
    raise exception 'Voce nao pode alterar o status do seu proprio registro.';
  end if;
  return new;
end;
$$;
drop trigger if exists prevent_self_status_change_league on public.league_applications;
create trigger prevent_self_status_change_league
before update of status on public.league_applications
for each row execute function public.prevent_self_status_change();
drop trigger if exists prevent_self_status_change_event on public.event_registrations;
create trigger prevent_self_status_change_event
before update of status on public.event_registrations
for each row execute function public.prevent_self_status_change();
drop trigger if exists prevent_self_status_change_booking on public.bookings;
create trigger prevent_self_status_change_booking
before update of status on public.bookings
for each row execute function public.prevent_self_status_change();
drop trigger if exists prevent_self_status_change_loan on public.loans;
create trigger prevent_self_status_change_loan
before update of status on public.loans
for each row execute function public.prevent_self_status_change();
