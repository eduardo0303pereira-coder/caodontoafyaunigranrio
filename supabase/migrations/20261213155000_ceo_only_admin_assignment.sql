-- CORRECAO: somente o CEO pode atribuir ou remover funcoes administrativas.
drop trigger if exists on_auth_user_created_first_admin on auth.users;
drop function if exists public.handle_first_admin();
drop trigger if exists on_auth_user_created_grant_admin on auth.users;
drop policy if exists "roles insert" on public.user_roles;
drop policy if exists "roles delete" on public.user_roles;
drop policy if exists "CEO alone assigns roles" on public.user_roles;
drop policy if exists "CEO alone revokes roles" on public.user_roles;
create policy "CEO alone assigns roles" on public.user_roles
for insert to authenticated with check (public.is_portal_owner());
create policy "CEO alone revokes roles" on public.user_roles
for delete to authenticated using (public.is_portal_owner());
revoke insert, delete on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;
create or replace function public.prevent_non_owner_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role = 'admin' and new.user_id <> 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then
    raise exception 'Somente o CEO pode atribuir a funcao de administrador.';
  end if;
  return new;
end $$;
drop trigger if exists prevent_non_owner_admin on public.user_roles;
create trigger prevent_non_owner_admin before insert or update on public.user_roles
for each row execute function public.prevent_non_owner_admin();
create or replace function public.grant_role_by_email(_email text, _role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
declare target_uid uuid;
begin
  if not public.is_portal_owner() then raise exception 'Somente o CEO pode conceder acessos.'; end if;
  select id into target_uid from auth.users where lower(email) = lower(trim(_email));
  if target_uid is null then raise exception 'Conta nao encontrada.'; end if;
  if target_uid = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then raise exception 'A conta CEO nao pode ser alterada.'; end if;
  insert into public.user_roles(user_id, role) values (target_uid, _role) on conflict (user_id, role) do nothing;
end $$;
revoke execute on function public.grant_role_by_email(text, public.app_role) from public, anon;
grant execute on function public.grant_role_by_email(text, public.app_role) to authenticated;
