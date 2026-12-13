-- Self-service registration with owner-controlled approval.
-- New auth users are always pending; client-side signup never grants a role.
create table if not exists public.staff_access_requests (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  requested_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  assigned_position text check (assigned_position in ('presidente','secretario','diretor'))
);

alter table public.staff_access_requests enable row level security;
revoke all on public.staff_access_requests from anon, authenticated;

create or replace function public.create_staff_access_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Existing official board members must not be turned into pending applicants.
  if not exists (select 1 from public.staff_positions p where p.user_id = new.id)
     and not exists (select 1 from public.user_roles r where r.user_id = new.id) then
    insert into public.staff_access_requests(user_id, email)
    values (new.id, coalesce(new.email, ''))
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_staff_request on auth.users;
create trigger on_auth_user_created_staff_request
after insert on auth.users
for each row execute function public.create_staff_access_request();

-- Backfill any accounts that already exist but have never received staff access.
insert into public.staff_access_requests(user_id, email)
select u.id, coalesce(u.email, '')
from auth.users u
where not exists (select 1 from public.staff_positions p where p.user_id = u.id)
  and not exists (select 1 from public.user_roles r where r.user_id = u.id)
on conflict (user_id) do nothing;

create or replace function public.list_staff_access_requests()
returns table(user_id uuid, email text, requested_at timestamptz, status text)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_portal_owner() then
    raise exception 'Somente a Presidência pode analisar solicitações.';
  end if;
  return query
    select r.user_id, r.email, r.requested_at, r.status
    from public.staff_access_requests r
    where r.status = 'pending'
    order by r.requested_at asc;
end;
$$;

create or replace function public.approve_staff_access_request(_user_id uuid, _position text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare target_email text;
begin
  if not public.is_portal_owner() then
    raise exception 'Somente a Presidência pode aprovar solicitações.';
  end if;
  if _position not in ('presidente','secretario','diretor') then
    raise exception 'Cargo inválido.';
  end if;

  select email into target_email
  from public.staff_access_requests
  where user_id = _user_id and status = 'pending'
  for update;

  if target_email is null then
    raise exception 'Solicitação não encontrada ou já analisada.';
  end if;

  perform public.grant_staff_position(target_email, _position);

  update public.staff_access_requests
  set status = 'approved',
      assigned_position = _position,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where user_id = _user_id;
end;
$$;

create or replace function public.reject_staff_access_request(_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_portal_owner() then
    raise exception 'Somente a Presidência pode recusar solicitações.';
  end if;
  update public.staff_access_requests
  set status = 'rejected',
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where user_id = _user_id and status = 'pending';
  if not found then
    raise exception 'Solicitação não encontrada ou já analisada.';
  end if;
end;
$$;

revoke execute on function public.create_staff_access_request() from public, anon, authenticated;
revoke execute on function public.list_staff_access_requests() from public, anon;
revoke execute on function public.approve_staff_access_request(uuid, text) from public, anon;
revoke execute on function public.reject_staff_access_request(uuid) from public, anon;
grant execute on function public.list_staff_access_requests() to authenticated;
grant execute on function public.approve_staff_access_request(uuid, text) to authenticated;
grant execute on function public.reject_staff_access_request(uuid) to authenticated;
