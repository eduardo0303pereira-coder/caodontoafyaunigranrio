-- ELO security phase 3: protect public reservation lookup with the booking protocol.
-- A student must possess the unguessable protocol returned at submission time.
alter table public.bookings
  alter column code set default upper(replace(gen_random_uuid()::text,'-',''));

drop function if exists public.my_space_bookings(text,text);

create function public.my_space_bookings(_email text,_code text)
returns table(
 code text,space_name text,starts_at timestamptz,ends_at timestamptz,status text,
 created_at timestamptz,organization text,activity text,review_note text
)
language sql stable security definer set search_path=public
as $$
 select b.code,coalesce(sp.name,'Ambiente a definir'),
        coalesce(s.starts_at,b.preferred_date::timestamp at time zone 'America/Sao_Paulo'),
        s.ends_at,b.status,b.created_at,b.organization,b.activity,b.review_note
 from public.bookings b
 left join public.availability_slots s on s.id=b.slot_id
 left join public.reservation_spaces sp on sp.id=s.space_id
 where b.email=lower(trim(_email))
   and b.code=upper(trim(_code))
 limit 1
$$;
revoke execute on function public.my_space_bookings(text,text) from public;
grant execute on function public.my_space_bookings(text,text) to anon,authenticated;

-- Allow only the validated cancel_booking RPC to change a student's own booking status.
create or replace function public.prevent_self_status_change()
returns trigger language plpgsql security definer set search_path=public
as $fn$
declare caller_email text;
begin
 if tg_table_name='bookings' and current_setting('app.allow_booking_cancel',true)='true' then
  return new;
 end if;
 caller_email:=lower(coalesce(auth.jwt()->>'email',''));
 if caller_email<>'' and caller_email=lower(coalesce(old.email,'')) and new.status is distinct from old.status then
  raise exception 'Voce nao pode alterar o status do seu proprio registro.';
 end if;
 return new;
end;
$fn$;

create or replace function public.cancel_booking(_code text,_email text)
returns void language plpgsql security definer set search_path=public
as $fn$
begin
 if coalesce(trim(_code),'')='' or coalesce(trim(_email),'')='' then
   raise exception 'Informe o protocolo e o e-mail usados na solicitação.';
 end if;
 perform set_config('app.allow_booking_cancel','true',true);
 update public.bookings
 set status='cancelado'
 where code=upper(trim(_code))
   and email=lower(trim(_email))
   and status in ('pendente','confirmado')
   and (
     (slot_id is null and preferred_date>=current_date)
     or exists(select 1 from public.availability_slots s where s.id=bookings.slot_id and s.starts_at>now())
   );
 if not found then
   raise exception 'Solicitação não encontrada, protocolo inválido ou reserva não pode mais ser cancelada.';
 end if;
end;
$fn$;

revoke execute on function public.cancel_booking(text,text) from public;
grant execute on function public.cancel_booking(text,text) to anon,authenticated;

-- The older lookup accepted only email + student registration, which exposed
-- reservation details to anyone who knew those two values.
create or replace function public.my_bookings(_email text,_registration text)
returns table(code text,service text,starts_at timestamptz,ends_at timestamptz,status text,created_at timestamptz)
language sql stable security definer set search_path=public
as $$
 select b.code,s.service,s.starts_at,s.ends_at,b.status,b.created_at
 from public.bookings b
 join public.availability_slots s on s.id=b.slot_id
 where false
$$;
revoke execute on function public.my_bookings(text,text) from public,anon,authenticated;

-- Disable legacy public booking RPCs that are no longer used by the current portal flow.
revoke execute on function public.submit_booking(uuid,text,text,text,text,text) from public,anon,authenticated;
revoke execute on function public.submit_space_booking(uuid,text,text,text,text,text,text,integer,text,text,text) from public,anon,authenticated;
