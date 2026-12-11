-- Additional information required for ELO room/lab reservations.
alter table public.bookings add column if not exists advisor_name text;
alter table public.bookings add column if not exists space_responsible text;

drop function if exists public.submit_space_booking(uuid,text,text,text,text,text,text,integer,text);

create function public.submit_space_booking(
 _slot_id uuid, _name text, _email text, _registration text, _phone text,
 _organization text, _activity text, _attendees integer, _purpose text,
 _advisor_name text, _space_responsible text
) returns text
language plpgsql security definer set search_path=public as $$
declare s public.availability_slots; sp public.reservation_spaces; c text;
begin
 if coalesce(length(trim(_name)),0) not between 2 and 120 then raise exception 'Informe o nome completo.'; end if;
 if coalesce(trim(_email),'') !~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then raise exception 'Informe um e-mail válido.'; end if;
 if coalesce(length(trim(_registration)),0) not between 1 and 40 then raise exception 'Informe sua matrícula.'; end if;
 if coalesce(length(trim(_organization)),0) not between 2 and 120 then raise exception 'Informe a liga acadêmica.'; end if;
 if _activity not in ('palestra','hands-on','estudos') then raise exception 'Selecione a finalidade do agendamento.'; end if;
 if _attendees is null or _attendees < 1 then raise exception 'Informe a quantidade de pessoas.'; end if;
 if coalesce(length(trim(_purpose)),0) not between 3 and 1000 then raise exception 'Informe o motivo do agendamento.'; end if;
 if coalesce(length(trim(_advisor_name)),0) not between 2 and 120 then raise exception 'Informe o professor orientador.'; end if;
 if coalesce(length(trim(_space_responsible)),0) not between 2 and 120 then raise exception 'Informe o responsável pelo laboratório ou sala.'; end if;
 select * into s from public.availability_slots where id=_slot_id for update;
 if s.id is null or s.space_id is null then raise exception 'Horário não encontrado.'; end if;
 select * into sp from public.reservation_spaces where id=s.space_id and active;
 if sp.id is null then raise exception 'Este espaço não está recebendo solicitações.'; end if;
 if _attendees > coalesce(sp.capacity,300) then raise exception 'A quantidade de pessoas excede a capacidade do espaço.'; end if;
 if s.blocked or s.starts_at <= now() or s.booked_count >= s.capacity then raise exception 'Este horário não está mais disponível.'; end if;
 insert into public.bookings(slot_id,name,email,registration,phone,organization,activity,attendees,purpose,advisor_name,space_responsible,status)
 values (_slot_id,trim(_name),lower(trim(_email)),trim(_registration),nullif(trim(_phone),''),trim(_organization),_activity,_attendees,trim(_purpose),trim(_advisor_name),trim(_space_responsible),'pendente')
 returning code into c;
 return c;
end $$;
revoke execute on function public.submit_space_booking(uuid,text,text,text,text,text,text,integer,text,text,text) from public;
grant execute on function public.submit_space_booking(uuid,text,text,text,text,text,text,integer,text,text,text) to anon, authenticated;
