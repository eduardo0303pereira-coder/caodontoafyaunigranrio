-- ELO: replace per-module staff grants with the three official board positions.
-- The second president is authenticated by the verified Supabase JWT email claim.
create table if not exists public.staff_positions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  position text not null check (position in ('presidente','secretario','diretor')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.staff_positions enable row level security;
revoke all on public.staff_positions from anon, authenticated;
grant select on public.staff_positions to authenticated;

create or replace function public.is_portal_owner()
returns boolean language sql stable security definer set search_path=public
as $$
 select auth.uid()='ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid
   or lower(coalesce(auth.jwt()->>'email',''))='thaynna.leite@outlook.com'
$$;
revoke execute on function public.is_portal_owner() from public,anon;
grant execute on function public.is_portal_owner() to authenticated;

-- The second president receives the president position automatically when their account exists.
insert into public.staff_positions(user_id,position,created_by)
select id,'presidente','ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid
from auth.users
where lower(email) in ('eduardo0303pereira@gmail.com','thaynna.leite@outlook.com')
on conflict(user_id) do update set position='presidente';

-- Preserve the existing invited team while converting the old editor role to Director.
insert into public.staff_positions(user_id,position,created_by)
select r.user_id,'diretor','ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid
from public.user_roles r
where r.role='editor' and r.user_id not in (
 select user_id from public.staff_positions
)
on conflict(user_id) do nothing;

-- The second president is represented by staff_positions only.
-- Do not insert a legacy admin role: the existing CEO-only trigger forbids it.

create or replace function public.my_staff_position()
returns text language sql stable security definer set search_path=public
as $$
 select case when public.is_portal_owner() then 'presidente'
 else (select p.position from public.staff_positions p where p.user_id=auth.uid()) end
$$;
revoke execute on function public.my_staff_position() from public,anon;
grant execute on function public.my_staff_position() to authenticated;

create or replace function public.has_module_access(_module text)
returns boolean language sql stable security definer set search_path=public
as $$
 select case
  when auth.uid() is null then false
  when public.is_portal_owner() then true
  else exists (
   select 1 from public.staff_positions p
   where p.user_id=auth.uid() and (
    p.position='secretario'
    or (p.position='diretor' and _module in ('eventos','odonto_day','editais'))
   )
  )
 end
$$;
revoke execute on function public.has_module_access(text) from public,anon;
grant execute on function public.has_module_access(text) to authenticated;

drop function if exists public.list_staff_access();
create function public.list_staff_access()
returns table(role_id uuid,user_id uuid,email text,role text,permissions text[],created_at timestamptz,staff_position text)
language plpgsql stable security definer set search_path=public
as $$
begin
 if not public.is_portal_owner() then raise exception 'Somente a Presidência pode gerenciar a equipe.'; end if;
 return query
 select r.id,r.user_id,u.email::text,r.role::text,
  coalesce(array_agg(mp.module_key order by mp.module_key) filter (where mp.module_key is not null),'{}'::text[]),
  r.created_at,coalesce(p.position,case when r.role='admin' then 'presidente' else 'diretor' end)
 from public.user_roles r
 join auth.users u on u.id=r.user_id
 left join public.staff_positions p on p.user_id=r.user_id
 left join public.staff_module_permissions mp on mp.user_id=r.user_id
 group by r.id,r.user_id,u.email,r.role,p.position,r.created_at
 union all
 select null::uuid,p.user_id,u.email::text,'position'::text,
  coalesce(array_agg(mp.module_key order by mp.module_key) filter (where mp.module_key is not null),'{}'::text[]),
  p.created_at,p.position
 from public.staff_positions p
 join auth.users u on u.id=p.user_id
 left join public.user_roles r on r.user_id=p.user_id
 left join public.staff_module_permissions mp on mp.user_id=p.user_id
 where r.user_id is null
 group by p.user_id,u.email,p.created_at,p.position
 order by 7,6;
end $$;

create or replace function public.grant_staff_position(_email text,_position text)
returns void language plpgsql security definer set search_path=public
as $$
declare target_user_id uuid; total_count integer;
begin
 if not public.is_portal_owner() then raise exception 'Somente a Presidência pode conceder acessos.'; end if;
 if _position not in ('presidente','secretario','diretor') then raise exception 'Cargo inválido.'; end if;
 select id into target_user_id from auth.users where lower(email)=lower(trim(_email));
 if target_user_id is null then raise exception 'Conta não encontrada.'; end if;
 if lower(trim(_email))='thaynna.leite@outlook.com' and _position<>'presidente' then raise exception 'A segunda Presidência não pode perder seu cargo.'; end if;
 select count(*) into total_count from public.staff_positions;
 if not exists(select 1 from public.staff_positions where user_id=target_user_id) and total_count>=10 then
   raise exception 'A equipe já atingiu o limite de 10 integrantes.';
 end if;
 if target_user_id='ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid or lower(trim(_email))='thaynna.leite@outlook.com' then
   if _position<>'presidente' then raise exception 'As duas contas da Presidência devem manter o cargo presidente.'; end if;
 end if;
 insert into public.staff_positions(user_id,position,created_by) values(target_user_id,_position,auth.uid())
 on conflict(user_id) do update set position=excluded.position;
 -- Only the original CEO account carries the legacy admin role.
 -- Other board positions are authorized by staff_positions.
 if _position <> 'presidente'
    and lower(trim(_email)) <> 'thaynna.leite@outlook.com'
    and target_user_id <> 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid then
   insert into public.user_roles(user_id,role)
   values(target_user_id,'editor'::public.app_role)
   on conflict(user_id,role) do nothing;
 end if;
 insert into public.staff_module_permissions(user_id,module_key,created_by)
 select target_user_id,modules.module_key,auth.uid() from unnest(
  case _position
   when 'presidente' then array['dashboard','agendamentos','materiais','emprestimos','odonto_day','eventos','ligas','inscricoes','editais','diretoria','configuracoes']
   when 'secretario' then array['dashboard','agendamentos','materiais','emprestimos','odonto_day','eventos','ligas','inscricoes','editais']
   else array['eventos','odonto_day','editais']
  end
 ) as modules(module_key)
 on conflict(user_id,module_key) do update set created_by=excluded.created_by;
end $$;

create or replace function public.revoke_staff_access(_user_id uuid)
returns void language plpgsql security definer set search_path=public
as $$
begin
 if not public.is_portal_owner() then raise exception 'Somente a Presidência pode remover acessos.'; end if;
 if _user_id in ('ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid) then raise exception 'A conta da Presidência não pode ser removida.'; end if;
 if exists(select 1 from auth.users where id=_user_id and lower(email)='thaynna.leite@outlook.com') then raise exception 'A segunda Presidência não pode ser removida.'; end if;
 delete from public.staff_module_permissions where user_id=_user_id;
 delete from public.staff_positions where user_id=_user_id;
 delete from public.user_roles where user_id=_user_id;
end $$;
revoke execute on function public.list_staff_access() from public,anon;
revoke execute on function public.grant_staff_position(text,text) from public,anon;
revoke execute on function public.revoke_staff_access(uuid) from public,anon;
grant execute on function public.list_staff_access() to authenticated;
grant execute on function public.grant_staff_position(text,text) to authenticated;
grant execute on function public.revoke_staff_access(uuid) to authenticated;
