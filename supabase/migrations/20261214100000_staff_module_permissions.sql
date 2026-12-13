-- ELO: permissions by administrative module, with a protected portal owner.
-- The CEO identity is the already verified auth.users UUID for eduardo0303pereira@gmail.com.

create table if not exists public.staff_module_permissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_key text not null check (module_key in (
    'dashboard',
    'agendamentos',
    'materiais',
    'emprestimos',
    'odonto_day',
    'eventos',
    'ligas',
    'inscricoes',
    'editais',
    'diretoria',
    'configuracoes'
  )),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (user_id, module_key)
);

alter table public.staff_module_permissions enable row level security;
revoke all on public.staff_module_permissions from anon, authenticated;
grant select on public.staff_module_permissions to authenticated;

create or replace function public.is_portal_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid
$$;

create policy "owner manages module permissions"
on public.staff_module_permissions
for all
to authenticated
using (public.is_portal_owner())
with check (public.is_portal_owner());

create or replace function public.list_staff_access()
returns table (
  role_id uuid,
  user_id uuid,
  email text,
  role public.app_role,
  permissions text[],
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_portal_owner() then
    raise exception 'Somente a conta CEO pode gerenciar os acessos.';
  end if;

  return query
  select
    r.id,
    r.user_id,
    u.email::text,
    r.role,
    coalesce(array_agg(p.module_key order by p.module_key)
      filter (where p.module_key is not null), '{}'::text[]),
    r.created_at
  from public.user_roles r
  join auth.users u on u.id = r.user_id
  left join public.staff_module_permissions p on p.user_id = r.user_id
  group by r.id, r.user_id, u.email, r.role, r.created_at
  order by r.created_at;
end
$$;

create or replace function public.grant_staff_access(
  _email text,
  _permissions text[]
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user_id uuid;
  allowed_modules text[] := array[
    'dashboard','agendamentos','materiais','emprestimos','odonto_day',
    'eventos','ligas','inscricoes','editais','diretoria','configuracoes'
  ];
begin
  if not public.is_portal_owner() then
    raise exception 'Somente a conta CEO pode conceder acessos.';
  end if;

  if coalesce(trim(_email), '') = '' then
    raise exception 'Informe o e-mail da conta.';
  end if;

  if exists (
    select 1 from unnest(coalesce(_permissions, '{}'::text[])) requested(module_key)
    where not (requested.module_key = any(allowed_modules))
  ) then
    raise exception 'Uma ou mais áreas selecionadas são inválidas.';
  end if;

  select id into target_user_id
  from auth.users
  where lower(email) = lower(trim(_email));

  if target_user_id is null then
    raise exception 'Nenhuma conta encontrada com esse e-mail. A pessoa precisa criar a conta primeiro.';
  end if;

  if target_user_id = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then
    raise exception 'A conta CEO já possui acesso total e não pode ser alterada por este formulário.';
  end if;

  insert into public.user_roles(user_id, role)
  values (target_user_id, 'editor')
  on conflict (user_id, role) do nothing;

  delete from public.staff_module_permissions where user_id = target_user_id;

  insert into public.staff_module_permissions(user_id, module_key, created_by)
  select target_user_id, requested.module_key, auth.uid()
  from unnest(coalesce(_permissions, '{}'::text[])) requested(module_key)
  on conflict (user_id, module_key) do nothing;
end
$$;

create or replace function public.revoke_staff_access(_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_portal_owner() then
    raise exception 'Somente a conta CEO pode remover acessos.';
  end if;

  if _user_id = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then
    raise exception 'A conta CEO não pode ter o próprio acesso removido.';
  end if;

  delete from public.staff_module_permissions where user_id = _user_id;
  delete from public.user_roles where user_id = _user_id and role = 'editor';
end
$$;

revoke execute on function public.is_portal_owner() from public, anon;
revoke execute on function public.list_staff_access() from public, anon;
revoke execute on function public.grant_staff_access(text, text[]) from public, anon;
revoke execute on function public.revoke_staff_access(uuid) from public, anon;
grant execute on function public.is_portal_owner() to authenticated;
grant execute on function public.list_staff_access() to authenticated;
grant execute on function public.grant_staff_access(text, text[]) to authenticated;
grant execute on function public.revoke_staff_access(uuid) to authenticated;
