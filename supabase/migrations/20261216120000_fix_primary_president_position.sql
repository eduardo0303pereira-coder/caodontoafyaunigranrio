-- Ensure the verified primary portal account is always listed as President.
-- This migration changes only the primary account's position and legacy role.
begin;

insert into public.staff_positions (user_id, position, created_by)
values (
  'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid,
  'presidente',
  'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid
)
on conflict (user_id)
do update set position = 'presidente';

insert into public.user_roles (user_id, role)
values (
  'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid,
  'admin'::public.app_role
)
on conflict (user_id, role) do nothing;

delete from public.user_roles
where user_id = 'ac703542-1cf2-431b-9c97-8f2bbabf4d2f'::uuid
  and role = 'editor'::public.app_role;

commit;
