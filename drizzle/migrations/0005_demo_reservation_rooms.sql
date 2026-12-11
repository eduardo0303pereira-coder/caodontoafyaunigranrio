-- Demo-only room list for the ELO reservations preview.
-- These examples are illustrative and must be replaced/confirmed by the institution.

update public.reservation_spaces
set name = case name
  when 'Sala de Reuniões 01' then 'Sala 304'
  when 'Sala de Estudos 02' then 'Sala 205'
  when 'Laboratório de Habilidades 01' then 'Laboratório 302C'
  when 'Laboratório Multidisciplinar 02' then 'Laboratório 105'
  else name end,
  location = case name
  when 'Sala de Reuniões 01' then 'Bloco A'
  when 'Sala de Estudos 02' then 'Bloco B'
  when 'Laboratório de Habilidades 01' then 'Bloco C'
  when 'Laboratório Multidisciplinar 02' then 'Bloco D'
  else location end,
  description = 'Ambiente de demonstração do sistema de reservas.',
  equipment = null,
  photo_url = null
where name in ('Sala de Reuniões 01','Sala de Estudos 02','Laboratório de Habilidades 01','Laboratório Multidisciplinar 02');

insert into public.reservation_spaces(name,kind,description,location,capacity,rules,equipment,photo_url,active)
select v.name,v.kind,'Ambiente de demonstração do sistema de reservas.',v.location,v.capacity,null,null,null,true
from (values
 ('Sala 108','sala','Bloco E',20),
 ('Sala 402','sala','Bloco F',25),
 ('Sala 207','sala','Bloco G',18),
 ('Laboratório 301H','laboratorio','Bloco H',16),
 ('Sala 203','sala','Bloco I',20),
 ('Laboratório 110J','laboratorio','Bloco J',16)
) as v(name,kind,location,capacity)
where not exists (
 select 1 from public.reservation_spaces s where s.name=v.name and s.location=v.location
);

-- Keep the preview useful with example weekday time slots for every demo room.
insert into public.availability_slots(service,space_id,starts_at,ends_at,capacity,notes)
select 'reserva de espaço',sp.id,
       (d::date + t.start_time) at time zone 'America/Sao_Paulo',
       (d::date + t.end_time) at time zone 'America/Sao_Paulo',
       1,'HORÁRIO DE DEMONSTRAÇÃO · não representa a agenda oficial'
from public.reservation_spaces sp
cross join generate_series(current_date+1,current_date+21,interval '1 day') d
cross join (values
 (time '09:00',time '10:00'),
 (time '10:30',time '11:30'),
 (time '14:00',time '15:00'),
 (time '15:30',time '16:30')
) t(start_time,end_time)
where sp.active
  and sp.description='Ambiente de demonstração do sistema de reservas.'
  and extract(isodow from d) between 1 and 5
  and not exists (
    select 1 from public.availability_slots a
    where a.space_id=sp.id
      and a.starts_at=(d::date+t.start_time) at time zone 'America/Sao_Paulo'
  );
