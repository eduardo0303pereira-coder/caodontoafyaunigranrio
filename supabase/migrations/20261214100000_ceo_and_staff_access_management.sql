-- ELO: establish the permanent CEO account and centralize staff access management.
-- The CEO is the existing Auth account confirmed by the project owner.
create or replace function public.is_portal_owner()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select auth.uid() = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid
$$;

revoke execute on function public.is_portal_owner() from public, anon;
grant execute on function public.is_portal_owner() to authenticated;

-- Remove automatic first-user elevation and ensure this existing account is an admin.
drop trigger if exists on_auth_user_created_first_admin on auth.users;
drop function if exists public.handle_first_admin();

insert into public.user_roles (user_id, role)
values ('ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid, 'admin')
on conflict (user_id, role) do nothing;

-- Harden role lookup: users can inspect only themselves; administrators can
-- inspect staff accounts. The CEO is always treated as an administrator.
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select case
    when _user_id = auth.uid() then
      exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
      or (public.is_portal_owner() and _role = 'admin')
    when public.is_portal_owner() or exists (
      select 1 from public.user_roles where user_id = auth.uid() and role = 'admin'
    ) then
      exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
    else false
  end
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select case
    when _user_id = auth.uid() then
      exists (select 1 from public.user_roles where user_id = _user_id)
      or public.is_portal_owner()
    when public.is_portal_owner() or exists (
      select 1 from public.user_roles where user_id = auth.uid() and role = 'admin'
    ) then
      exists (select 1 from public.user_roles where user_id = _user_id)
    else false
  end
$$;

-- Only the CEO may grant administrator status; admins may grant editor access.
create or replace function public.grant_role_by_email(_email text, _role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
declare target_uid uuid;
begin
  if not public.is_portal_owner()
     and not public.has_role(auth.uid(), 'admin') then
    raise exception 'Sem permissão';
  end if;
  if _role = 'admin' and not public.is_portal_owner() then
    raise exception 'Somente o CEO pode conceder acesso de administrador';
  end if;
  select id into target_uid from auth.users where lower(email) = lower(trim(_email));
  if target_uid is null then
    raise exception 'Nenhuma conta encontrada com este e-mail. A pessoa precisa criar a conta primeiro.';
  end if;
  if target_uid = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid and _role <> 'admin' then
    raise exception 'O acesso principal do CEO não pode ser alterado';
  end if;
  insert into public.user_roles(user_id, role) values (target_uid, _role)
  on conflict (user_id, role) do nothing;
end
$$;

create or replace function public.list_staff()
returns table(role_id uuid, user_id uuid, email text, role public.app_role, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_portal_owner() and not public.has_role(auth.uid(), 'admin') then
    raise exception 'Sem permissão';
  end if;
  return query
    select r.id, r.user_id, u.email::text, r.role, r.created_at
    from public.user_roles r
    join auth.users u on u.id = r.user_id
    order by case when r.user_id = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then 0 else 1 end, r.created_at;
end
$$;

-- Prevent removal or demotion of the CEO account, even through direct table access.
create or replace function public.protect_portal_owner_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.user_id = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid and old.role = 'admin' then
    raise exception 'O acesso principal do CEO não pode ser removido';
  end if;
  return old;
end
$$;
drop trigger if exists protect_portal_owner_role on public.user_roles;
create trigger protect_portal_owner_role
before delete on public.user_roles
for each row execute function public.protect_portal_owner_role();

drop policy if exists "roles insert" on public.user_roles;
create policy "roles insert" on public.user_roles for insert to authenticated
with check (
  (select public.is_portal_owner())
  or (
    (select public.has_role((select auth.uid()), 'admin'))
    and role <> 'admin'
  )
);

revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.is_staff(uuid) from public, anon;
revoke execute on function public.grant_role_by_email(text, public.app_role) from public, anon;
revoke execute on function public.list_staff() from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.is_staff(uuid) to authenticated, service_role;
grant execute on function public.grant_role_by_email(text, public.app_role) to authenticated;
grant execute on function public.list_staff() to authenticated;
