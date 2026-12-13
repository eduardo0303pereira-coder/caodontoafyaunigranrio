-- ELO security hardening: preserve the existing administrator and prevent
-- public sign-up from ever granting the administrator role automatically.

do $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    raise exception 'Security migration stopped: no administrator role exists. Create/verify the authorized administrator before applying.';
  end if;
end
$$;

drop trigger if exists on_auth_user_created_first_admin on auth.users;
drop function if exists public.handle_first_admin();

-- A signed-in user may inspect their own role. Only an administrator may
-- inspect another account's role or staff status.
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    case
      when _user_id = auth.uid() then
        exists (
          select 1 from public.user_roles
          where user_id = _user_id and role = _role
        )
      when exists (
        select 1 from public.user_roles
        where user_id = auth.uid() and role = 'admin'
      ) then
        exists (
          select 1 from public.user_roles
          where user_id = _user_id and role = _role
        )
      else false
    end
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    case
      when _user_id = auth.uid() then
        exists (select 1 from public.user_roles where user_id = _user_id)
      when exists (
        select 1 from public.user_roles
        where user_id = auth.uid() and role = 'admin'
      ) then
        exists (select 1 from public.user_roles where user_id = _user_id)
      else false
    end
$$;

revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.is_staff(uuid) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.is_staff(uuid) to authenticated, service_role;
