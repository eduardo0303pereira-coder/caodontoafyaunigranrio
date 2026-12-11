-- ELO database migration for Supabase/Lovable deployment.
-- Adds reservation spaces, demo availability, material requests and reservation details.
-- Existing base schema (0000-0002 in drizzle/migrations) is assumed to be present.
-- Demo rooms and time slots are explicitly illustrative and must be validated by the institution.


-- ===== Imported from drizzle/migrations/0003_full_reservations_material_support.sql =====


-- ELO: complete room/lab reservations and student material support.
-- Demo spaces and stock below are explicitly fictitious and can be edited/deleted.

create table if not exists public.reservation_spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null check (kind in ('sala','laboratorio')),
  description text,
  location text,
  capacity integer check (capacity is null or capacity > 0),
  rules text,
  equipment text,
  photo_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.reservation_spaces enable row level security;
grant select on public.reservation_spaces to anon, authenticated;
grant insert, update, delete on public.reservation_spaces to authenticated;
create policy "reservation spaces public active" on public.reservation_spaces
 for select to anon using (active);
create policy "reservation spaces staff read" on public.reservation_spaces
 for select to authenticated using (active or (select public.is_staff((select auth.uid()))));
create policy "reservation spaces staff insert" on public.reservation_spaces
 for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "reservation spaces staff update" on public.reservation_spaces
 for update to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "reservation spaces staff delete" on public.reservation_spaces
 for delete to authenticated using ((select public.is_staff((select auth.uid()))));

alter table public.availability_slots add column if not exists space_id uuid references public.reservation_spaces(id) on delete restrict;
alter table public.availability_slots add column if not exists recurrence_group uuid;
alter table public.availability_slots add column if not exists public_note text;
create index if not exists availability_slots_space_start_idx on public.availability_slots(space_id, starts_at);
alter table public.bookings add column if not exists organization text;
alter table public.bookings add column if not exists activity text;
alter table public.bookings add column if not exists attendees integer;
alter table public.bookings add column if not exists reviewed_at timestamptz;
alter table public.bookings add column if not exists review_note text;
alter table public.bookings add column if not exists cancellation_reason text;
alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings add constraint bookings_status_check check (status in ('pendente','confirmado','rejeitado','cancelado'));

create or replace function public.submit_space_booking(
 _slot_id uuid, _name text, _email text, _registration text, _phone text,
 _organization text, _activity text, _attendees integer, _purpose text
) returns text
language plpgsql security definer set search_path=public as $$
declare s public.availability_slots; sp public.reservation_spaces; c text;
begin
 if coalesce(length(trim(_name)),0) not between 2 and 120 then raise exception 'Informe o nome completo.'; end if;
 if coalesce(trim(_email),'') !~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then raise exception 'Informe um e-mail válido.'; end if;
 if coalesce(length(trim(_registration)),0) not between 1 and 40 then raise exception 'Informe sua matrícula.'; end if;
 if coalesce(length(trim(_organization)),0) not between 2 and 120 then raise exception 'Informe a liga ou organização responsável.'; end if;
 if coalesce(length(trim(_activity)),0) not between 2 and 100 then raise exception 'Informe o tipo de atividade.'; end if;
 if _attendees is null or _attendees < 1 then raise exception 'Informe a quantidade de participantes.'; end if;
 select * into s from public.availability_slots where id=_slot_id for update;
 if s.id is null or s.space_id is null then raise exception 'Horário não encontrado.'; end if;
 select * into sp from public.reservation_spaces where id=s.space_id and active;
 if sp.id is null then raise exception 'Este espaço não está recebendo solicitações.'; end if;
 if _attendees > coalesce(sp.capacity,300) then raise exception 'A quantidade de participantes excede a capacidade do espaço.'; end if;
 if s.blocked or s.starts_at <= now() or s.booked_count >= s.capacity then raise exception 'Este horário não está mais disponível.'; end if;
 insert into public.bookings(slot_id,name,email,registration,phone,organization,activity,attendees,purpose,status)
 values (_slot_id,trim(_name),lower(trim(_email)),trim(_registration),nullif(trim(_phone),''),trim(_organization),trim(_activity),_attendees,nullif(trim(_purpose),''),'pendente')
 returning code into c;
 return c;
end $$;
revoke execute on function public.submit_space_booking(uuid,text,text,text,text,text,text,integer,text) from public;
grant execute on function public.submit_space_booking(uuid,text,text,text,text,text,text,integer,text) to anon, authenticated;

create or replace function public.my_space_bookings(_email text,_registration text)
returns table(code text,space_name text,starts_at timestamptz,ends_at timestamptz,status text,created_at timestamptz,organization text,activity text,review_note text)
language sql stable security definer set search_path=public as $$
 select b.code,sp.name,s.starts_at,s.ends_at,b.status,b.created_at,b.organization,b.activity,b.review_note
 from public.bookings b join public.availability_slots s on s.id=b.slot_id
 join public.reservation_spaces sp on sp.id=s.space_id
 where b.email=lower(trim(_email)) and b.registration=trim(_registration)
 order by s.starts_at desc
$$;
revoke execute on function public.my_space_bookings(text,text) from public;
grant execute on function public.my_space_bookings(text,text) to anon, authenticated;

-- Demo space records. Names and details are illustrative, not official campus inventory.
insert into public.reservation_spaces(name,kind,description,location,capacity,rules,equipment,active)
select v.name,v.kind,v.description,v.location,v.capacity,v.rules,v.equipment,true
from (values
 ('Sala de Reuniões 01','sala','Espaço demonstrativo para reuniões de ligas, planejamento e encontros acadêmicos.','Bloco L · Exemplo',12,'Solicitar organização prévia das cadeiras. Deixar o ambiente limpo ao sair.','Mesa, cadeiras, quadro branco'),
 ('Sala de Estudos 02','sala','Sala demonstrativa para grupos de estudo, monitorias e reuniões.','Bloco L · Exemplo',20,'Respeitar o limite de participantes e o horário reservado.','Mesas, cadeiras, quadro'),
 ('Laboratório de Habilidades 01','laboratorio','Ambiente demonstrativo para atividades práticas supervisionadas.','Bloco L · Exemplo',16,'Uso condicionado à autorização e acompanhamento docente. Não retirar equipamentos.','Bancadas, manequins demonstrativos'),
 ('Laboratório Multidisciplinar 02','laboratorio','Espaço demonstrativo para atividades acadêmicas e práticas de Odontologia.','Bloco C · Exemplo',18,'Uso mediante autorização do responsável técnico.','Bancadas e pontos de apoio')
) as v(name,kind,description,location,capacity,rules,equipment)
where not exists(select 1 from public.reservation_spaces);
-- Generate demo availability for the next 21 days, weekday daytime periods.
insert into public.availability_slots(service,space_id,starts_at,ends_at,capacity,notes)
select 'reserva de espaço',sp.id,(d::date + t.start_time) at time zone 'America/Sao_Paulo',(d::date + t.end_time) at time zone 'America/Sao_Paulo',1,'HORÁRIO FICTÍCIO · ajustar conforme disponibilidade oficial'
from public.reservation_spaces sp
cross join generate_series(current_date+1,current_date+21,interval '1 day') d
cross join (values (time '09:00',time '10:00'),(time '10:30',time '11:30'),(time '14:00',time '15:00'),(time '15:30',time '16:30')) t(start_time,end_time)
where sp.active and extract(isodow from d) between 1 and 5
and not exists(select 1 from public.availability_slots a where a.space_id=sp.id and a.starts_at=(d::date+t.start_time) at time zone 'America/Sao_Paulo');

-- Student material requests and individual requested items.
create table if not exists public.material_requests (
 id uuid primary key default gen_random_uuid(),
 protocol text not null unique default ('MAT-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))),
 student_name text not null check(length(trim(student_name)) between 2 and 120),
 email text not null check(length(email)<=200),
 registration text not null check(length(trim(registration)) between 1 and 40),
 phone text,
 semester text,
 admission_type text not null check(admission_type in ('prouni','sisu','ampla_concorrencia')),
 proof_path text,
 notes text,
 status text not null default 'recebido' check(status in ('recebido','em_analise','atendimento_parcial','atendido','nao_atendido','cancelado')),
 review_note text,
 reviewed_at timestamptz,
 reviewed_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint material_proof_required check ((admission_type='ampla_concorrencia') or proof_path is not null)
);
create table if not exists public.material_request_items (
 id uuid primary key default gen_random_uuid(),
 request_id uuid not null references public.material_requests(id) on delete cascade,
 material_id uuid references public.materials(id) on delete set null,
 material_name text not null check(length(trim(material_name)) between 1 and 160),
 quantity integer not null check(quantity between 1 and 100),
 quantity_approved integer not null default 0 check(quantity_approved between 0 and 100),
 quantity_delivered integer not null default 0 check(quantity_delivered between 0 and 100),
 details text,
 fulfillment_note text,
 created_at timestamptz not null default now()
);
create index if not exists material_requests_priority_idx on public.material_requests
 ((case admission_type when 'prouni' then 1 when 'sisu' then 2 else 3 end),created_at);
create index if not exists material_requests_status_idx on public.material_requests(status,created_at desc);
create index if not exists material_request_items_request_idx on public.material_request_items(request_id);
alter table public.material_requests enable row level security;
alter table public.material_request_items enable row level security;
grant select,update,delete on public.material_requests to authenticated;
grant insert on public.material_requests to anon,authenticated;
grant select,update,delete on public.material_request_items to authenticated;
grant insert on public.material_request_items to anon,authenticated;
create policy "material requests staff read" on public.material_requests for select to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "material requests staff update" on public.material_requests for update to authenticated using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create policy "material requests staff delete" on public.material_requests for delete to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "material requests public submit" on public.material_requests for insert to anon,authenticated with check (
 length(trim(student_name)) between 2 and 120 and email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
 and length(trim(registration)) between 1 and 40
 and admission_type in ('prouni','sisu','ampla_concorrencia')
 and ((admission_type='ampla_concorrencia' and proof_path is null) or (admission_type in ('prouni','sisu') and proof_path is not null))
 and status='recebido'
);
create policy "material request items staff read" on public.material_request_items for select to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "material request items staff update" on public.material_request_items for update to authenticated using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create policy "material request items staff delete" on public.material_request_items for delete to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "material request items public submit" on public.material_request_items for insert to anon,authenticated with check (
 quantity between 1 and 100 and quantity_approved=0 and quantity_delivered=0
 and exists(select 1 from public.material_requests r where r.id=request_id and r.status='recebido')
);

-- Private proof bucket: anonymous users may upload but cannot list or read documents.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('student-proofs','student-proofs',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "student proofs upload" on storage.objects;
create policy "student proofs upload" on storage.objects for insert to anon,authenticated
with check(bucket_id='student-proofs' and (storage.foldername(name))[1]='proofs');
drop policy if exists "student proofs staff read" on storage.objects;
create policy "student proofs staff read" on storage.objects for select to authenticated
using(bucket_id='student-proofs' and (select public.is_staff((select auth.uid()))));
drop policy if exists "student proofs staff delete" on storage.objects;
create policy "student proofs staff delete" on storage.objects for delete to authenticated
using(bucket_id='student-proofs' and (select public.is_staff((select auth.uid()))));

-- Fictitious starter inventory, clearly labelled as examples.
insert into public.material_categories(name)
values ('Instrumentais'),('Biossegurança'),('Materiais de consumo'),('Modelos e estudo')
on conflict(name) do nothing;
insert into public.materials(name,description,category_id,quantity_total,quantity_available,conditions,unavailable)
select v.name,v.description,c.id,v.total,v.available,'DADO FICTÍCIO · substituir pelas quantidades reais',false
from (values
 ('Espelho clínico nº 5','Instrumental demonstrativo para exame clínico.','Instrumentais',12,12),
 ('Sonda exploradora nº 5','Instrumental demonstrativo para exame clínico.','Instrumentais',10,8),
 ('Pinça clínica','Instrumental demonstrativo para atividades acadêmicas.','Instrumentais',10,10),
 ('Kit acadêmico de biossegurança','Kit ilustrativo com itens de proteção individual.','Biossegurança',20,15),
 ('Manequim odontológico de estudo','Modelo didático demonstrativo para treinamento.','Modelos e estudo',4,3),
 ('Placa de vidro para manipulação','Material demonstrativo para atividades práticas.','Materiais de consumo',15,12),
 ('Espátula para manipulação','Instrumento demonstrativo para atividades práticas.','Instrumentais',8,8),
 ('Caixa organizadora de instrumentais','Acessório demonstrativo para acondicionamento.','Materiais de consumo',6,6)
) v(name,description,category,total,available)
join public.material_categories c on c.name=v.category
where not exists(select 1 from public.materials);



-- ===== Imported from drizzle/migrations/0004_atomic_material_request_submission.sql =====


-- Atomic public submission for material requests; keeps student records private.
create or replace function public.submit_material_request(
 _student_name text,_email text,_registration text,_phone text,_semester text,
 _admission_type text,_proof_path text,_notes text,_items jsonb
) returns table(request_id uuid,protocol text)
language plpgsql security definer set search_path=public as $$
declare rid uuid; p text; item jsonb;
begin
 if coalesce(length(trim(_student_name)),0) not between 2 and 120 then raise exception 'Informe seu nome completo.'; end if;
 if coalesce(trim(_email),'') !~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then raise exception 'Informe um e-mail válido.'; end if;
 if coalesce(length(trim(_registration)),0) not between 1 and 40 then raise exception 'Informe sua matrícula.'; end if;
 if _admission_type not in ('prouni','sisu','ampla_concorrencia') then raise exception 'Modalidade inválida.'; end if;
 if _admission_type in ('prouni','sisu') and coalesce(trim(_proof_path),'')='' then raise exception 'Comprovante obrigatório para PROUNI e SISU.'; end if;
 if jsonb_typeof(_items)<>'array' or jsonb_array_length(_items)<1 or jsonb_array_length(_items)>30 then raise exception 'Inclua entre 1 e 30 materiais.'; end if;
 insert into public.material_requests(student_name,email,registration,phone,semester,admission_type,proof_path,notes,status)
 values(trim(_student_name),lower(trim(_email)),trim(_registration),nullif(trim(_phone),''),nullif(trim(_semester),''),_admission_type,nullif(trim(_proof_path),''),nullif(trim(_notes),''),'recebido')
 returning id,material_requests.protocol into rid,p;
 for item in select value from jsonb_array_elements(_items) loop
   if coalesce(length(trim(item->>'name')),0) not between 1 and 160
      or coalesce((item->>'quantity')::integer,0) not between 1 and 100 then
      raise exception 'Confira o nome e a quantidade dos materiais.';
   end if;
   insert into public.material_request_items(request_id,material_name,quantity,details)
   values(rid,trim(item->>'name'),(item->>'quantity')::integer,nullif(trim(item->>'details'),''));
 end loop;
 return query select rid,p;
end $$;
revoke execute on function public.submit_material_request(text,text,text,text,text,text,text,text,jsonb) from public;
grant execute on function public.submit_material_request(text,text,text,text,text,text,text,text,jsonb) to anon,authenticated;
drop policy if exists "material requests public submit" on public.material_requests;
drop policy if exists "material request items public submit" on public.material_request_items;
revoke insert on public.material_requests,public.material_request_items from anon,authenticated;



-- ===== Imported from drizzle/migrations/0005_demo_reservation_rooms.sql =====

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



-- ===== Imported from drizzle/migrations/0006_reservation_request_details.sql =====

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
