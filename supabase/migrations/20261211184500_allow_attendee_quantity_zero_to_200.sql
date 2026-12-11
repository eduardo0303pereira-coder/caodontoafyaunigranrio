-- ELO: allow students to request an activity without choosing the room.
alter table public.bookings alter column slot_id drop not null;
alter table public.bookings add column if not exists preferred_date date;
alter table public.bookings add column if not exists preferred_time text;

create or replace function public.bookings_sync()
returns trigger language plpgsql security definer set search_path=public as $$
declare s public.availability_slots;
begin
 if tg_op='INSERT' then
   if new.slot_id is not null then
     select * into s from public.availability_slots where id=new.slot_id for update;
     if s.id is null then raise exception 'Horário não encontrado'; end if;
     if s.blocked or s.starts_at<now() or s.booked_count>=s.capacity then raise exception 'Este horário não está disponível'; end if;
     update public.availability_slots set booked_count=booked_count+1 where id=s.id;
   end if;
 elsif tg_op='UPDATE' then
   if old.slot_id is distinct from new.slot_id then
     if old.slot_id is not null and old.status not in ('rejeitado','cancelado') then
       update public.availability_slots set booked_count=greatest(booked_count-1,0) where id=old.slot_id;
     end if;
     if new.slot_id is not null and new.status not in ('rejeitado','cancelado') then
       select * into s from public.availability_slots where id=new.slot_id for update;
       if s.id is null or s.blocked or s.starts_at<now() or s.booked_count>=s.capacity then raise exception 'O horário escolhido não está disponível'; end if;
       update public.availability_slots set booked_count=booked_count+1 where id=new.slot_id;
     end if;
   elsif old.status not in ('rejeitado','cancelado') and new.status in ('rejeitado','cancelado') then
     if old.slot_id is not null then update public.availability_slots set booked_count=greatest(booked_count-1,0) where id=old.slot_id; end if;
   elsif old.status in ('rejeitado','cancelado') and new.status not in ('rejeitado','cancelado') and new.slot_id is not null then
     select * into s from public.availability_slots where id=new.slot_id for update;
     if s.booked_count>=s.capacity then raise exception 'Este horário já está ocupado'; end if;
     update public.availability_slots set booked_count=booked_count+1 where id=new.slot_id;
   end if;
 elsif tg_op='DELETE' then
   if old.slot_id is not null and old.status not in ('rejeitado','cancelado') then
     update public.availability_slots set booked_count=greatest(booked_count-1,0) where id=old.slot_id;
   end if;
   return old;
 end if;
 return new;
end $$;

drop trigger if exists bookings_sync on public.bookings;
create trigger bookings_sync before insert or update of status,slot_id or delete on public.bookings
for each row execute function public.bookings_sync();

create or replace function public.submit_space_request(
 _name text,_email text,_registration text,_phone text,_organization text,_activity text,
 _attendees integer,_purpose text,_advisor_name text,_space_responsible text,
 _preferred_date date,_preferred_time text
) returns text language plpgsql security definer set search_path=public as $$
declare c text;
begin
 if coalesce(length(trim(_name)),0) not between 2 and 120 then raise exception 'Informe o nome completo.'; end if;
 if coalesce(trim(_email),'') !~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then raise exception 'Informe um e-mail válido.'; end if;
 if coalesce(length(trim(_registration)),0) not between 1 and 40 then raise exception 'Informe sua matrícula.'; end if;
 if coalesce(length(trim(_organization)),0) not between 2 and 120 then raise exception 'Informe a liga acadêmica ou organização.'; end if;
 if _activity not in ('palestra','hands-on','estudos','reuniao','outro') then raise exception 'Selecione a finalidade.'; end if;
 if _attendees is null or _attendees<0 or _attendees>200 then raise exception 'Selecione uma quantidade entre 0 e 200 pessoas.'; end if;
 if coalesce(length(trim(_purpose)),0) not between 3 and 1000 then raise exception 'Descreva a atividade e a estrutura necessária.'; end if;
 if coalesce(length(trim(_advisor_name)),0) not between 2 and 120 then raise exception 'Informe o professor orientador.'; end if;
 if coalesce(length(trim(_space_responsible)),0) not between 2 and 120 then raise exception 'Informe o responsável pela atividade.'; end if;
 if _preferred_date is null or _preferred_date<current_date then raise exception 'Informe uma data futura.'; end if;
 if coalesce(length(trim(_preferred_time)),0) not between 2 and 80 then raise exception 'Informe o horário desejado.'; end if;
 insert into public.bookings(slot_id,name,email,registration,phone,organization,activity,attendees,purpose,advisor_name,space_responsible,preferred_date,preferred_time,status)
 values(null,trim(_name),lower(trim(_email)),trim(_registration),nullif(trim(_phone),''),trim(_organization),_activity,_attendees,trim(_purpose),trim(_advisor_name),trim(_space_responsible),_preferred_date,trim(_preferred_time),'pendente')
 returning code into c;
 return c;
end $$;
revoke execute on function public.submit_space_request(text,text,text,text,text,text,integer,text,text,text,date,text) from public;
grant execute on function public.submit_space_request(text,text,text,text,text,text,integer,text,text,text,date,text) to anon,authenticated;

create or replace function public.my_space_bookings(_email text,_registration text)
returns table(code text,space_name text,starts_at timestamptz,ends_at timestamptz,status text,created_at timestamptz,organization text,activity text,review_note text)
language sql stable security definer set search_path=public as $$
 select b.code,coalesce(sp.name,'Ambiente a definir'),
        coalesce(s.starts_at,b.preferred_date::timestamp at time zone 'America/Sao_Paulo'),
        s.ends_at,b.status,b.created_at,b.organization,b.activity,b.review_note
 from public.bookings b
 left join public.availability_slots s on s.id=b.slot_id
 left join public.reservation_spaces sp on sp.id=s.space_id
 where b.email=lower(trim(_email)) and b.registration=trim(_registration)
 order by b.created_at desc
$$;
