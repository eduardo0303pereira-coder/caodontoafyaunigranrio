-- ELO: students request only the room type; staff assigns the exact room/lab and slot.
alter table public.bookings
  add column if not exists space_kind text not null default 'sala'
  check (space_kind in ('sala','laboratorio'));

create or replace function public.submit_space_request(
 _name text,_email text,_registration text,_phone text,_organization text,_activity text,
 _space_kind text,_attendees integer,_purpose text,_advisor_name text,_space_responsible text,
 _preferred_date date,_preferred_time text
) returns text language plpgsql security definer set search_path=public as $$
declare c text;
begin
 if coalesce(length(trim(_name)),0) not between 2 and 120 then raise exception 'Informe o nome completo.'; end if;
 if coalesce(trim(_email),'') !~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then raise exception 'Informe um e-mail válido.'; end if;
 if coalesce(length(trim(_registration)),0) not between 1 and 40 then raise exception 'Informe sua matrícula.'; end if;
 if coalesce(length(trim(_organization)),0) not between 2 and 120 then raise exception 'Informe a liga acadêmica ou organização.'; end if;
 if _activity not in ('palestra','hands-on','estudos','reuniao','outro') then raise exception 'Selecione a finalidade.'; end if;
 if _space_kind not in ('sala','laboratorio') then raise exception 'Selecione sala ou laboratório.'; end if;
 if _attendees is null or _attendees<0 or _attendees>200 then raise exception 'Selecione uma quantidade entre 0 e 200 pessoas.'; end if;
 if coalesce(length(trim(_purpose)),0) not between 3 and 1000 then raise exception 'Descreva a atividade e a estrutura necessária.'; end if;
 if coalesce(length(trim(_advisor_name)),0) not between 2 and 120 then raise exception 'Informe o professor orientador.'; end if;
 if coalesce(length(trim(_space_responsible)),0) not between 2 and 120 then raise exception 'Informe o responsável pela atividade.'; end if;
 if _preferred_date is null or _preferred_date<current_date then raise exception 'Informe uma data futura.'; end if;
 if coalesce(length(trim(_preferred_time)),0) not between 2 and 80 then raise exception 'Informe o horário desejado.'; end if;
 insert into public.bookings(slot_id,name,email,registration,phone,organization,activity,space_kind,attendees,purpose,advisor_name,space_responsible,preferred_date,preferred_time,status)
 values(null,trim(_name),lower(trim(_email)),trim(_registration),nullif(trim(_phone),''),trim(_organization),_activity,_space_kind,_attendees,trim(_purpose),trim(_advisor_name),trim(_space_responsible),_preferred_date,trim(_preferred_time),'pendente')
 returning code into c;
 return c;
end $$;
revoke execute on function public.submit_space_request(text,text,text,text,text,text,text,integer,text,text,text,date,text) from public;
grant execute on function public.submit_space_request(text,text,text,text,text,text,text,integer,text,text,text,date,text) to anon,authenticated;

drop function if exists public.my_space_bookings(text,text);
create function public.my_space_bookings(_email text,_registration text)
returns table(code text,space_name text,starts_at timestamptz,ends_at timestamptz,status text,created_at timestamptz,organization text,activity text,review_note text,preferred_date date,preferred_time text,space_kind text)
language sql stable security definer set search_path=public as $$
 select b.code,coalesce(sp.name,'Ambiente a definir'),
        s.starts_at,s.ends_at,b.status,b.created_at,b.organization,b.activity,b.review_note,
        b.preferred_date,b.preferred_time,b.space_kind
 from public.bookings b
 left join public.availability_slots s on s.id=b.slot_id
 left join public.reservation_spaces sp on sp.id=s.space_id
 where b.email=lower(trim(_email)) and b.registration=trim(_registration)
 order by b.created_at desc
$$;
revoke execute on function public.my_space_bookings(text,text) from public;
grant execute on function public.my_space_bookings(text,text) to anon,authenticated;
