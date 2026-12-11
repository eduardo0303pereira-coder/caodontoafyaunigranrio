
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
