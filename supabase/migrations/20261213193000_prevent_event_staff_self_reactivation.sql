-- Prevent event staff from changing their own registration and enforce capacity on reactivation.
-- A server-controlled owner marker makes ownership independent from editable email fields.

alter table public.event_registrations
  add column if not exists registered_by uuid references auth.users(id) on delete set null;

create or replace function public.event_reg_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  e public.events%rowtype;
begin
  if tg_op = 'INSERT' then
    -- Never trust a client-supplied owner marker.
    new.registered_by := auth.uid();

    select * into e
      from public.events
      where id = new.event_id
      for update;

    if e.id is null or not e.published then
      raise exception 'Evento não encontrado';
    end if;

    new.status := 'confirmada';
    new.email := lower(trim(new.email));

    if not e.registrations_open then
      raise exception 'As inscrições estão encerradas';
    end if;
    if e.registration_deadline is not null and now() > e.registration_deadline then
      raise exception 'O prazo de inscrição terminou';
    end if;
    if e.capacity is not null and e.registered_count >= e.capacity then
      raise exception 'As vagas estão esgotadas';
    end if;

    update public.events
      set registered_count = registered_count + 1
      where id = e.id;

    return new;

  elsif tg_op = 'UPDATE' then
    -- The owner marker and event association can never be changed by a client.
    if new.registered_by is distinct from old.registered_by
       or new.event_id is distinct from old.event_id then
      raise exception 'Não é permitido alterar a origem ou o evento da inscrição.';
    end if;

    if old.status = 'cancelada' and new.status <> 'cancelada' then
      select * into e
        from public.events
        where id = old.event_id
        for update;

      if e.id is null then
        raise exception 'Evento não encontrado';
      end if;
      if e.capacity is not null and e.registered_count >= e.capacity then
        raise exception 'Não é possível reativar esta inscrição: o evento atingiu a capacidade máxima.';
      end if;

      update public.events
        set registered_count = registered_count + 1
        where id = old.event_id;

    elsif old.status <> 'cancelada' and new.status = 'cancelada' then
      update public.events
        set registered_count = greatest(registered_count - 1, 0)
        where id = old.event_id;
    end if;

    return new;

  elsif tg_op = 'DELETE' then
    if old.status <> 'cancelada' then
      update public.events
        set registered_count = greatest(registered_count - 1, 0)
        where id = old.event_id;
    end if;
    return old;
  end if;

  return null;
end;
$$;

drop trigger if exists event_reg_sync on public.event_registrations;
create trigger event_reg_sync
  before insert or update or delete
  on public.event_registrations
  for each row execute function public.event_reg_sync();

drop policy if exists event_registrations_staff_update on public.event_registrations;
create policy event_registrations_staff_update
  on public.event_registrations
  for update to authenticated
  using (
    (public.is_portal_owner() or (registered_by is not null and registered_by <> auth.uid()))
    and exists (
      select 1
      from public.events e
      where e.id = event_id
        and (
          (e.kind = 'odonto_day' and public.has_module_access('odonto_day'))
          or (e.kind <> 'odonto_day' and public.has_module_access('eventos'))
        )
    )
  )
  with check (
    registered_by is distinct from auth.uid()
    and exists (
      select 1
      from public.events e
      where e.id = event_id
        and (
          (e.kind = 'odonto_day' and public.has_module_access('odonto_day'))
          or (e.kind <> 'odonto_day' and public.has_module_access('eventos'))
        )
    )
  );

comment on column public.event_registrations.registered_by is
  'Set by the database from auth.uid() at insert; immutable ownership marker used to prevent staff self-review.';
