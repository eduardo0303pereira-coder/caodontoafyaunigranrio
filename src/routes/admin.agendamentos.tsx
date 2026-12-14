import { createFileRoute } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Users, CalendarClock, Building2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StatusPill } from "@/components/site/PublicPage";
import { supabase, fmtDateTime, fmtTime, logAction, errorMessage } from "@/lib/portal";
import { toast } from "sonner";

export const Route=createFileRoute("/admin/agendamentos")({component:Page});
const db=supabase as any;
type Space={id:string;name:string;kind:"sala"|"laboratorio";description:string|null;location:string|null;capacity:number|null;rules:string|null;equipment:string|null;photo_url:string|null;active:boolean};

function Page(){
 const qc=useQueryClient();const [spaceEdit,setSpaceEdit]=useState<any>(null);const [slotEdit,setSlotEdit]=useState<any>(null);const [busy,setBusy]=useState(false);const [assignment,setAssignment]=useState<Record<string,string>>({});const [bookingFilter,setBookingFilter]=useState("pendente");
 const spaces=useQuery({queryKey:["admin","reservation-spaces"],queryFn:async()=>{const{data,error}=await db.from("reservation_spaces").select("*").order("name");if(error)throw error;return data as Space[];}});
 const slots=useQuery({queryKey:["admin","reservation-slots"],queryFn:async()=>{const{data,error}=await db.from("availability_slots").select("*,space:reservation_spaces(*)").not("space_id","is",null).order("starts_at",{ascending:true});if(error)throw error;return data??[];}});
 const bookings=useQuery({queryKey:["admin","space-bookings"],queryFn:async()=>{const{data,error}=await db.from("bookings").select("*,slot:availability_slots(*,space:reservation_spaces(*))").order("created_at",{ascending:false});if(error)throw error;return data??[];}});
 async function refresh(){await qc.invalidateQueries({queryKey:["admin"]});await qc.invalidateQueries({queryKey:["reservation-spaces"]});await qc.invalidateQueries({queryKey:["reservation-slots"]});}
 async function saveSpace(){
  if(!spaceEdit?.name?.trim()||!spaceEdit.kind)return void toast.error("Informe nome e tipo do espaço.");
  setBusy(true);
  const p={name:spaceEdit.name.trim(),kind:spaceEdit.kind,description:spaceEdit.description||null,location:spaceEdit.location||null,capacity:spaceEdit.capacity?Number(spaceEdit.capacity):null,rules:spaceEdit.rules||null,equipment:spaceEdit.equipment||null,active:spaceEdit.active??true};
  const r=spaceEdit.id?await db.from("reservation_spaces").update(p).eq("id",spaceEdit.id):await db.from("reservation_spaces").insert(p);
  setBusy(false);if(r.error)return void toast.error(errorMessage(r.error));
  await logAction(spaceEdit.id?"editou":"cadastrou","espaço de reserva",p.name);toast.success("Espaço salvo.");setSpaceEdit(null);await refresh();
 }
 async function saveSlot(){
  if(!slotEdit?.space_id||!slotEdit.starts_at||!slotEdit.ends_at)return void toast.error("Preencha espaço, início e término.");
  if(new Date(slotEdit.ends_at)<=new Date(slotEdit.starts_at))return void toast.error("O término precisa ser posterior ao início.");
  setBusy(true);
  const start=new Date(slotEdit.starts_at);const end=new Date(slotEdit.ends_at);
  const base={service:"reserva de espaço",space_id:slotEdit.space_id,capacity:Number(slotEdit.capacity||1),blocked:slotEdit.blocked??false,notes:slotEdit.notes||null};
  let error:any=null;
  if(slotEdit.id){const r=await db.from("availability_slots").update({...base,starts_at:start.toISOString(),ends_at:end.toISOString()}).eq("id",slotEdit.id);error=r.error;}
  else{
   const count=slotEdit.repeatWeekly?4:1;
   for(let i=0;i<count;i++){const a=new Date(start);const b=new Date(end);a.setDate(a.getDate()+7*i);b.setDate(b.getDate()+7*i);const r=await db.from("availability_slots").insert({...base,starts_at:a.toISOString(),ends_at:b.toISOString()});if(r.error){error=r.error;break;}}
  }
  setBusy(false);if(error)return void toast.error(errorMessage(error));
  await logAction(slotEdit.id?"editou":"criou","horário de reserva",start.toISOString());toast.success(slotEdit.id?"Horário atualizado.":slotEdit.repeatWeekly?"4 horários semanais criados.":"Horário criado.");setSlotEdit(null);await refresh();
 }
 async function status(b:any,value:string){const{error}=await db.from("bookings").update({status:value,reviewed_at:new Date().toISOString()}).eq("id",b.id);if(error)return void toast.error(errorMessage(error));await logAction("alterou status","reserva",b.code+" · "+value);toast.success("Solicitação atualizada.");await refresh();}
 async function assignSpace(b:any){const slotId=assignment[b.id];if(!slotId)return void toast.error("Escolha um horário e ambiente para confirmar.");const{error}=await db.from("bookings").update({slot_id:slotId,status:"confirmado",reviewed_at:new Date().toISOString()}).eq("id",b.id);if(error)return void toast.error(errorMessage(error));await logAction("atribuiu ambiente","reserva",b.code+" · "+slotId);toast.success("Ambiente atribuído e solicitação confirmada.");await refresh();}
 async function cleanupModels(){
  if(!spaces.data?.length){toast.error("Aguarde o carregamento dos ambientes.");return;}
  if(!confirm("Manter um ambiente e um horário como modelos? Horários e ambientes que tenham reservas vinculadas serão preservados."))return;
  setBusy(true);
  try{
   const [{data:allSlots,error:slotsError},{data:linkedBookings,error:bookingsError}]=await Promise.all([
    db.from("availability_slots").select("id,space_id,starts_at"),
    db.from("bookings").select("slot_id").not("slot_id","is",null)
   ]);
   if(slotsError)throw slotsError;
   if(bookingsError)throw bookingsError;
   const currentSpaces=spaces.data??[];
   const slotsList=allSlots??[];
   const linkedSlotIds=new Set((linkedBookings??[]).map((b:any)=>b.slot_id).filter(Boolean));
   const modelSpace=currentSpaces.find(s=>slotsList.some((slot:any)=>slot.space_id===s.id))??currentSpaces[0];
   const modelSlot=slotsList.find((slot:any)=>slot.space_id===modelSpace.id&&!linkedSlotIds.has(slot.id))??slotsList.find((slot:any)=>slot.space_id===modelSpace.id)??null;
   let removedSlots=0,keptLinkedSlots=0,removedSpaces=0,keptLinkedSpaces=0,failed=0;
   for(const slot of slotsList){
    if(modelSlot&&slot.id===modelSlot.id)continue;
    if(linkedSlotIds.has(slot.id)){keptLinkedSlots++;continue;}
    const{error}=await db.from("availability_slots").delete().eq("id",slot.id);
    if(error){failed++;}else removedSlots++;
   }
   for(const space of currentSpaces){
    if(space.id===modelSpace.id)continue;
    const linkedForSpace=slotsList.some((slot:any)=>slot.space_id===space.id&&linkedSlotIds.has(slot.id));
    if(linkedForSpace){keptLinkedSpaces++;continue;}
    const{data:remaining,error:remainingError}=await db.from("availability_slots").select("id").eq("space_id",space.id).limit(1);
    if(remainingError){failed++;continue;}
    if(remaining?.length){keptLinkedSpaces++;continue;}
    const{error}=await db.from("reservation_spaces").delete().eq("id",space.id);
    if(error){failed++;}else removedSpaces++;
   }
   await refresh();
   if(failed)toast.error(`Limpeza parcial: ${removedSpaces} ambiente(s) e ${removedSlots} horário(s) removido(s). ${failed} operação(ões) não puderam ser concluídas.`);
   else toast.success(`Modelo mantido. ${removedSpaces} ambiente(s) e ${removedSlots} horário(s) extra(s) removido(s). ${keptLinkedSlots+keptLinkedSpaces} registro(s) com reservas foram preservados.`);
  }catch(error){toast.error("Não foi possível organizar os modelos: "+errorMessage(error));}
  finally{setBusy(false);}
 }
 async function removeSpace(s:Space){if(!confirm("Excluir este espaço? Só será possível se não houver horários vinculados."))return;const{error}=await db.from("reservation_spaces").delete().eq("id",s.id);if(error)return void toast.error(errorMessage(error));toast.success("Espaço excluído.");await refresh();}
 async function removeSlot(s:any){if(s.booked_count>0)return void toast.error("Este horário possui reservas vinculadas.");if(!confirm("Excluir este horário?"))return;const{error}=await db.from("availability_slots").delete().eq("id",s.id);if(error)return void toast.error(errorMessage(error));toast.success("Horário excluído.");await refresh();}
 const pending=(bookings.data??[]).filter((b:any)=>b.status==="pendente").length;
 const confirmed=(bookings.data??[]).filter((b:any)=>b.status==="confirmado").length;\n const visibleBookings=(bookings.data??[]).filter((b:any)=>bookingFilter==="todos"||b.status===bookingFilter);
 return <div className="space-y-6 pb-8">
  <header className="relative overflow-hidden rounded-2xl bg-[#1D2643] px-5 py-6 text-white shadow-[0_12px_30px_rgba(29,38,67,.12)] sm:px-8 sm:py-8"><div className="pointer-events-none absolute -right-8 -top-16 size-56 rounded-full border border-white/10"/><div className="relative"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#C7D2E8]">ELO · gestão de espaços</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">Agendamentos</h1><p className="mt-1 text-sm text-white/70">Cadastre ambientes, publique horários e responda aos pedidos.</p></div></header>
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Ambientes" value={spaces.data?.length??0}/><Metric label="Pendentes" value={pending}/><Metric label="Confirmadas" value={confirmed}/></div>
  <section><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-[#1D2643]">Ambientes</h2><p className="text-xs text-muted-foreground">Salas e laboratórios disponíveis.</p></div><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={busy||!spaces.data?.length} onClick={()=>void cleanupModels()}><Trash2 className="mr-1 size-4"/>Manter só 1 modelo</Button><Button size="sm" onClick={()=>setSpaceEdit({kind:"sala",active:true})}><Plus className="mr-1 size-4"/>Novo ambiente</Button></div></div>
   <div className="mt-3 grid gap-3 sm:grid-cols-2">{(spaces.data??[]).map(s=><article key={s.id} className="overflow-hidden rounded-xl border border-border bg-card"><div className="grid h-14 place-items-center bg-[#F1F3F7] text-[#43557E]"><Building2 className="size-5"/></div><div className="p-3"><div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-[#1D2643]">{s.name}</p><p className="text-xs text-muted-foreground">{s.kind==="sala"?"Sala":"Laboratório"}{s.location?" · "+s.location:""}</p></div><StatusPill tone={s.active?"ok":"off"}>{s.active?"Ativo":"Inativo"}</StatusPill></div><div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">{s.capacity&&<><Users className="size-3"/>Até {s.capacity} pessoas</>}</div><div className="mt-3 flex justify-end gap-1"><Button size="sm" variant="outline" onClick={()=>setSpaceEdit(s)}><Pencil className="mr-1 size-3"/>Editar</Button><Button size="sm" variant="outline" onClick={()=>setSpaceEdit({...s,id:undefined,name:`${s.name} (cópia)`})}><Copy className="mr-1 size-3"/>Duplicar</Button><Button size="sm" variant="ghost" onClick={()=>void removeSpace(s)}><Trash2 className="size-4 text-destructive"/></Button></div></div></article>)}{spaces.data?.length===0&&<p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground sm:col-span-2">Cadastre os ambientes para que apareçam na página pública.</p>}</div>
  </section>
  <section><div className="flex items-center justify-between gap-3"><div><h2 className="font-bold text-[#1D2643]">Horários</h2><p className="text-xs text-muted-foreground">Você pode criar um horário ou repetir semanalmente.</p></div><Button size="sm" variant="outline" disabled={!spaces.data?.some(s=>s.active)} onClick={()=>setSlotEdit({capacity:1,blocked:false,repeatWeekly:false})}><Plus className="mr-1 size-4"/>Novo horário</Button></div>
   <div className="mt-3 space-y-2">{(slots.data??[]).map((s:any)=><div key={s.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card p-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#1D2643]">{s.space?.name}</p><p className="text-xs text-muted-foreground">{fmtDateTime(s.starts_at)} · {fmtTime(s.starts_at)}–{fmtTime(s.ends_at)}</p><p className="text-[11px] text-muted-foreground">{s.booked_count}/{s.capacity} pedidos</p></div><div className="flex shrink-0 items-center gap-1"><StatusPill tone={s.blocked?"off":s.booked_count>=s.capacity?"warn":"ok"}>{s.blocked?"Bloqueado":s.booked_count>=s.capacity?"Lotado":"Livre"}</StatusPill><Button size="icon" variant="ghost" aria-label="Editar horário" onClick={()=>setSlotEdit({...s,starts_at:toLocal(s.starts_at),ends_at:toLocal(s.ends_at),repeatWeekly:false})}><Pencil className="size-3.5"/></Button><Button size="icon" variant="ghost" aria-label="Duplicar horário" onClick={()=>setSlotEdit({...s,id:undefined,starts_at:toLocal(s.starts_at),ends_at:toLocal(s.ends_at),repeatWeekly:false,booked_count:0})}><Copy className="size-3.5"/></Button><Button size="icon" variant="ghost" aria-label="Excluir horário" disabled={s.booked_count>0} onClick={()=>void removeSlot(s)}><Trash2 className="size-3.5 text-destructive"/></Button></div></div>)}{slots.data?.length===0&&<p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">Nenhum horário publicado ainda.</p>}</div>
  </section>
  <section><div><h2 className="font-bold text-[#1D2643]">Pedidos de reserva</h2><p className="text-xs text-muted-foreground">Veja cada pedido por situação e resolva os pendentes primeiro.</p></div><div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant={bookingFilter==="pendente"?"default":"outline"} onClick={()=>setBookingFilter("pendente")}>Pendentes ({pending})</Button><Button size="sm" variant={bookingFilter==="confirmado"?"default":"outline"} onClick={()=>setBookingFilter("confirmado")}>Confirmados ({confirmed})</Button><Button size="sm" variant={bookingFilter==="rejeitado"?"default":"outline"} onClick={()=>setBookingFilter("rejeitado")}>Recusados</Button><Button size="sm" variant={bookingFilter==="todos"?"default":"outline"} onClick={()=>setBookingFilter("todos")}>Todos</Button></div><div className="mt-3 space-y-3">{visibleBookings.map((b:any)=><article key={b.id} className="rounded-xl border border-border bg-card p-3 sm:p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold text-[#1D2643]">{b.slot?.space?.name||"Ambiente a definir"} · {b.organization||"Organização"}</p><p className="text-xs text-muted-foreground">{b.slot?fmtDateTime(b.slot.starts_at)+" · "+fmtTime(b.slot.ends_at):"Data desejada: "+(b.preferred_date||"—")+" · Horário: "+(b.preferred_time||"—")}</p></div><StatusPill tone={b.status==="confirmado"?"ok":b.status==="pendente"?"warn":"off"}>{b.status}</StatusPill></div><div className="mt-3 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2"><p><strong>Responsável:</strong> {b.name}</p><p><strong>Matrícula:</strong> {b.registration}</p><p><strong>E-mail:</strong> {b.email}</p><p><strong>Finalidade:</strong> {b.activity||"—"}</p><p><strong>Participantes:</strong> {b.attendees??"—"}</p><p><strong>Liga acadêmica:</strong> {b.organization||"—"}</p><p><strong>Professor orientador:</strong> {b.advisor_name||"—"}</p><p><strong>Responsável pelo espaço:</strong> {b.space_responsible||"—"}</p><p><strong>Protocolo:</strong> <span className="font-mono">{b.code}</span></p></div>{b.purpose&&<p className="mt-2 text-xs text-muted-foreground"><strong>Motivo:</strong> {b.purpose}</p>}{b.status==="pendente"&&<div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]"><Select value={assignment[b.id]??""} onValueChange={v=>setAssignment(old=>({...old,[b.id]:v}))}><SelectTrigger><SelectValue placeholder="Definir sala / laboratório e horário"/></SelectTrigger><SelectContent>{(slots.data??[]).filter((s:any)=>!s.blocked&&s.booked_count<s.capacity&&new Date(s.starts_at)>new Date()).map((s:any)=><SelectItem key={s.id} value={s.id}>{s.space?.name} · {fmtDateTime(s.starts_at)} · {fmtTime(s.starts_at)}–{fmtTime(s.ends_at)}</SelectItem>)}</SelectContent></Select><Button size="sm" onClick={()=>void assignSpace(b)}>Atribuir e confirmar</Button><Button size="sm" variant="outline" onClick={()=>void status(b,"rejeitado")}>Recusar</Button></div>}</article>)}{visibleBookings.length===0&&<p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">{bookingFilter==="pendente"?"Não há pedidos pendentes.": "Não há pedidos nesta categoria."}</p>}</div></section>
  <Dialog open={!!spaceEdit} onOpenChange={o=>!o&&setSpaceEdit(null)}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{spaceEdit?.id?"Editar ambiente":"Novo ambiente"}</DialogTitle></DialogHeader>{spaceEdit&&<div className="grid gap-3"><Field label="Nome"><Input value={spaceEdit.name??""} onChange={e=>setSpaceEdit({...spaceEdit,name:e.target.value})}/></Field><Field label="Tipo"><Select value={spaceEdit.kind??"sala"} onValueChange={v=>setSpaceEdit({...spaceEdit,kind:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="sala">Sala</SelectItem><SelectItem value="laboratorio">Laboratório</SelectItem></SelectContent></Select></Field><Field label="Bloco / localização"><Input value={spaceEdit.location??""} onChange={e=>setSpaceEdit({...spaceEdit,location:e.target.value})}/></Field><Field label="Capacidade de pessoas"><Input type="number" min="1" value={spaceEdit.capacity??""} onChange={e=>setSpaceEdit({...spaceEdit,capacity:e.target.value})}/></Field><Field label="Descrição curta"><Textarea rows={2} value={spaceEdit.description??""} onChange={e=>setSpaceEdit({...spaceEdit,description:e.target.value})}/></Field><Field label="Equipamentos (opcional)"><Input value={spaceEdit.equipment??""} onChange={e=>setSpaceEdit({...spaceEdit,equipment:e.target.value})} placeholder="Projetor, bancadas, computadores…"/></Field><Field label="Orientações de uso"><Textarea rows={2} value={spaceEdit.rules??""} onChange={e=>setSpaceEdit({...spaceEdit,rules:e.target.value})}/></Field><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={spaceEdit.active??true} onChange={e=>setSpaceEdit({...spaceEdit,active:e.target.checked})}/> Exibir na página pública</label><Button disabled={busy} onClick={()=>void saveSpace()}>{busy?"Salvando…":"Salvar ambiente"}</Button></div>}</DialogContent></Dialog>
  <Dialog open={!!slotEdit} onOpenChange={o=>!o&&setSlotEdit(null)}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{slotEdit?.id?"Editar horário":"Publicar horário"}</DialogTitle></DialogHeader>{slotEdit&&<div className="grid gap-3"><Field label="Ambiente"><Select value={slotEdit.space_id??""} onValueChange={v=>setSlotEdit({...slotEdit,space_id:v})}><SelectTrigger><SelectValue placeholder="Selecione"/></SelectTrigger><SelectContent>{(spaces.data??[]).filter(s=>s.active).map(s=><SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select></Field><Field label="Início"><Input type="datetime-local" value={slotEdit.starts_at??""} onChange={e=>setSlotEdit({...slotEdit,starts_at:e.target.value})}/></Field><Field label="Término"><Input type="datetime-local" value={slotEdit.ends_at??""} onChange={e=>setSlotEdit({...slotEdit,ends_at:e.target.value})}/></Field><Field label="Vagas simultâneas"><Input type="number" min="1" value={slotEdit.capacity??1} onChange={e=>setSlotEdit({...slotEdit,capacity:Number(e.target.value)})}/></Field><Field label="Observação (opcional)"><Input value={slotEdit.notes??""} onChange={e=>setSlotEdit({...slotEdit,notes:e.target.value})}/></Field>{!slotEdit.id&&<label className="flex items-center gap-2 rounded-lg bg-[#F4F5F8] p-3 text-sm"><input type="checkbox" checked={!!slotEdit.repeatWeekly} onChange={e=>setSlotEdit({...slotEdit,repeatWeekly:e.target.checked})}/> Repetir semanalmente por 4 semanas</label>}<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={slotEdit.blocked??false} onChange={e=>setSlotEdit({...slotEdit,blocked:e.target.checked})}/> Publicar como bloqueado</label><Button disabled={busy} onClick={()=>void saveSlot()}>{busy?"Salvando…":"Salvar horário"}</Button></div>}</DialogContent></Dialog>
 </div>;
}
function Field({label,children}:{label:string;children:ReactNode}){return <div className="grid gap-1.5"><Label>{label}</Label>{children}</div>;}
function Metric({label,value}:{label:string;value:number}){return <div className="rounded-xl border border-border bg-card p-3"><p className="text-[11px] text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-bold text-[#1D2643]">{value}</p></div>;}
function toLocal(v:string){const d=new Date(v);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);}
