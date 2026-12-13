-- ELO security fix: only the CEO may assign or revoke portal roles.
-- Public sign-up must never create an administrator or grant any staff role.

drop trigger if exists on_auth_user_created_first_admin on auth.users;
drop function if exists public.handle_first_admin();

drop policy if exists "roles insert" on public.user_roles;
drop policy if exists "roles delete" on public.user_roles;

create policy "CEO alone assigns roles" on public.user_roles
for insert to authenticated with check (public.is_portal_owner());

create policy "CEO alone revokes roles" on public.user_roles
for delete to authenticated using (public.is_portal_owner());

revoke insert, delete on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

create or replace function public.grant_role_by_email(_email text, _role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
declare target_uid uuid;
begin
  if not public.is_portal_owner() then
    raise exception 'Somente a conta CEO pode conceder ou alterar níveis de acesso.';
  end if;
  select id into target_uid from auth.users where lower(email) = lower(trim(_email));
  if target_uid is null then raise exception 'Nenhuma conta encontrada com esse e-mail.'; end if;
  if target_uid = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then
    raise exception 'A conta CEO não pode ser alterada por este procedimento.';
  end if;
  insert into public.user_roles(user_id, role) values (target_uid, _role)
  on conflict (user_id, role) do nothing;
end $$;

revoke execute on function public.grant_role_by_email(text, public.app_role) from public, anon;
grant execute on function public.grant_role_by_email(text, public.app_role) to authenticated;

create or replace function public.prevent_non_owner_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role = 'admin' and new.user_id <> 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then
    raise exception 'Somente a conta CEO pode ser administradora principal.';
  end if;
  return new;
end $$;
drop trigger if exists prevent_non_owner_admin on public.user_roles;
create trigger prevent_non_owner_admin before insert or update on public.user_roles
for each row execute function public.prevent_non_owner_admin();
