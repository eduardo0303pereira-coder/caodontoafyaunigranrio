import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, CalendarDays, Clock3, FlaskConical, Users, MapPin, CheckCircle2, AlertCircle } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PublicPage, Container, EmptyState, StatusPill } from "@/components/site/PublicPage";
import { SignupForm } from "@/components/site/SignupForm";
import { supabase, fmtDate, fmtTime, fmtDateTime, errorMessage } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/agendamentos")({
  head: () => seo("Reservas de espaços", "Consulte salas e laboratórios e solicite uma reserva para atividades acadêmicas."),
  component: Page,
});
const db = supabase as any;
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

function Page() {
 return <PublicPage>
  <section className="bg-[#1D2643] text-white"><Container className="py-8 sm:py-10">
   <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">ELO · espaços acadêmicos</p>
   <h1 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-[-.045em] sm:text-4xl">Encontre o espaço ideal para sua atividade.</h1>
   <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">Escolha o bloco e a sala, consulte os horários e envie seu pedido.</p>
  </Container></section>
  <Container className="py-6 sm:py-8"><Tabs defaultValue="solicitar">
   <TabsList className="grid h-auto w-full max-w-md grid-cols-2"><TabsTrigger value="solicitar" className="py-2.5">Reservar espaço</TabsTrigger><TabsTrigger value="minhas" className="py-2.5">Minhas reservas</TabsTrigger></TabsList>
   <TabsContent value="solicitar" className="mt-6"><ReservationRequest/></TabsContent>
   <TabsContent value="minhas" className="mt-6"><MyBookings/></TabsContent>
  </Tabs></Container>
 </PublicPage>;
}

function ReservationRequest(){
 const qc=useQueryClient();
 const spaces=useQuery({queryKey:["reservation-spaces"],queryFn:async()=>{const{data,error}=await db.from("reservation_spaces").select("*").eq("active",true).order("kind").order("name");if(error)throw error;return data??[];}});
 const [spaceId,setSpaceId]=useState("");const [day,setDay]=useState<Date>();const [slotId,setSlotId]=useState("");
 const slots=useQuery({queryKey:["reservation-slots",spaceId],enabled:!!spaceId,queryFn:async()=>{const{data,error}=await db.from("availability_slots").select("*").eq("space_id",spaceId).gte("starts_at",new Date().toISOString()).order("starts_at");if(error)throw error;return data??[];}});
 const byDay=useMemo(()=>{const m=new Map<string,any[]>();for(const s of slots.data??[]){const k=dayKey(new Date(s.starts_at));m.set(k,[...(m.get(k)??[]),s]);}return m;},[slots.data]);
 const availableDays=[...byDay.entries()].filter(([,a])=>a.some(s=>!s.blocked&&s.booked_count<s.capacity)).map(([k])=>new Date(k+"T12:00:00"));
 const space=spaces.data?.find((s:any)=>s.id===spaceId);const slot=slots.data?.find((s:any)=>s.id===slotId);const daySlots=day?byDay.get(dayKey(day))??[]:[];
 if(spaces.isLoading)return <div className="py-12 text-center text-sm text-muted-foreground">Carregando espaços…</div>;
 if(spaces.isError)return <div className="rounded-xl border border-[#E7C9C4] bg-[#FFF8F6] p-5 text-sm text-[#8A3D32]"><AlertCircle className="mr-2 inline size-4"/>Não foi possível carregar os espaços. Atualize a página ou tente novamente. <Button variant="outline" size="sm" className="ml-2" onClick={()=>void spaces.refetch()}>Tentar novamente</Button><p className="mt-2 text-xs opacity-80">{errorMessage(spaces.error)}</p></div>;
 if(!spaces.data?.length)return <EmptyState title="Espaços em organização" text="A diretoria ainda está cadastrando os espaços disponíveis para reserva."/>;
 return <div className="grid gap-7 lg:grid-cols-[.9fr_1.1fr]">
  <section><div className="mb-3 flex items-center justify-between"><div><h2 className="text-lg font-bold text-[#1D2643]">1. Escolha um ambiente</h2><p className="text-xs text-muted-foreground">Identifique pelo bloco e número da sala.</p></div><span className="text-xs text-muted-foreground">{spaces.data.length} opções</span></div><div className="mb-3 rounded-lg bg-[#F7F5F0] px-3 py-2 text-xs text-[#43557E]">Ambientes e horários ilustrativos para demonstração do sistema.</div>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">{spaces.data.map((s:any)=><button key={s.id} onClick={()=>{setSpaceId(s.id);setDay(undefined);setSlotId("");}} className={`group overflow-hidden rounded-xl border text-left transition hover:border-[#9AA8C4] ${spaceId===s.id?"border-[#31487A] bg-[#F5F6F9] ring-1 ring-[#31487A]":"border-border bg-card"}`}>
    <div className="flex items-center justify-between bg-[#F1F3F7] px-4 py-3 text-[#43557E]"><span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">{s.kind==="laboratorio"?<FlaskConical className="size-4"/>:<Building2 className="size-4"/>}{s.kind==="laboratorio"?"Laboratório":"Sala"}</span><span className="rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-[#31487A]">{s.location||"Bloco não informado"}</span></div>
    <div className="p-3.5"><div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-[#1D2643]">{s.name}</p></div><span className={`mt-1 size-3 shrink-0 rounded-full ${spaceId===s.id?"bg-[#31487A]":"border border-[#B8C1D0]"}`}/></div>
     <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">{s.location&&<span><MapPin className="mr-1 inline size-3"/>{s.location}</span>}{s.capacity&&<span><Users className="mr-1 inline size-3"/>Até {s.capacity} pessoas</span>}</div>
     {s.description&&<p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{s.description}</p>}
     
    </div>
   </button>)}</div>
   {space?.rules&&<div className="mt-3 rounded-lg bg-[#F7F5F0] p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#43557E]">Orientações de uso</p><p className="mt-1 whitespace-pre-line text-xs leading-5 text-[#43557E]">{space.rules}</p></div>}
  </section>
  <section><div className="mb-3"><h2 className="text-lg font-bold text-[#1D2643]">2. Escolha data e horário</h2><p className="text-xs text-muted-foreground">Os dias destacados possuem horários livres.</p></div>
   {!spaceId?<div className="grid min-h-64 place-items-center rounded-xl border border-dashed p-6 text-center"><div><CalendarDays className="mx-auto size-8 text-[#9AA8C4]"/><p className="mt-3 font-semibold text-[#1D2643]">Primeiro, escolha um ambiente</p><p className="mt-1 text-sm text-muted-foreground">O calendário será exibido aqui.</p></div></div>:slots.isLoading?<div className="py-12 text-center text-sm text-muted-foreground">Buscando horários…</div>:slots.isError?<div className="rounded-xl border border-[#E7C9C4] bg-[#FFF8F6] p-4 text-sm text-[#8A3D32]">Não foi possível carregar os horários. <Button variant="outline" size="sm" onClick={()=>void slots.refetch()}>Tentar novamente</Button></div>:<div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="rounded-xl border border-border bg-card p-2"><Calendar mode="single" selected={day} onSelect={d=>{setDay(d);setSlotId("");}} modifiers={{available:availableDays}} modifiersClassNames={{available:"font-bold text-primary underline underline-offset-4"}} disabled={d=>!byDay.has(dayKey(d))}/></div>
    <div className="min-w-0">{!day?<div className="grid min-h-52 place-items-center rounded-xl bg-[#F7F8FA] p-4 text-center"><div><CalendarDays className="mx-auto size-7 text-[#9AA8C4]"/><p className="mt-2 text-sm font-medium text-[#1D2643]">Selecione uma data</p></div></div>:<><h3 className="mb-3 text-sm font-semibold text-[#1D2643]">{fmtDate(day.toISOString())}</h3><div className="grid grid-cols-2 gap-2">{daySlots.map((s:any)=>{const full=s.blocked||s.booked_count>=s.capacity;return <button key={s.id} disabled={full} onClick={()=>setSlotId(s.id)} className={`rounded-lg border p-3 text-left transition ${slotId===s.id?"border-[#31487A] bg-[#F1F3F8] ring-1 ring-[#31487A]":"border-border bg-card hover:border-[#9AA8C4]"} disabled:opacity-45`}><span className="flex items-center gap-1.5 text-sm font-semibold text-[#1D2643]"><Clock3 className="size-3.5"/>{fmtTime(s.starts_at)}</span><span className="mt-1 block text-[10px] text-muted-foreground">{full?"Indisponível": "Disponível"}</span></button>})}</div></>}</div>
   </div>}
   {slot&&<div className="mt-5 rounded-xl border border-[#D7DDE8] bg-[#F8F9FB] p-4"><div className="flex items-center gap-2 text-[#31487A]"><CheckCircle2 className="size-4"/><p className="text-xs font-bold uppercase tracking-wider">Horário selecionado</p></div><p className="mt-1 font-semibold text-[#1D2643]">{space.name}</p><p className="text-sm text-muted-foreground">{fmtDateTime(slot.starts_at)} – {fmtTime(slot.ends_at)}</p><div className="mt-4"><SignupForm submitLabel="Enviar pedido de reserva" extras={[{name:"activity",label:"Finalidade do agendamento",type:"select",required:true,options:[{value:"palestra",label:"Palestra"},{value:"hands-on",label:"Hands-on"},{value:"estudos",label:"Estudos"}]},{name:"attendees",label:"Quantidade de pessoas",type:"number",required:true,min:1,max:space.capacity??300},{name:"purpose",label:"Motivo / descrição da atividade",type:"textarea",required:true},{name:"organization",label:"Liga acadêmica",required:true},{name:"advisor_name",label:"Professor(a) orientador(a)",required:true},{name:"space_responsible",label:"Responsável pelo laboratório / sala",required:true}]} onSubmit={async v=>{const{data,error}=await db.rpc("submit_space_booking",{_slot_id:slot.id,_name:v.name,_email:v.email,_registration:v.registration,_phone:v.phone,_organization:v["organization"],_activity:v["activity"],_attendees:Number(v["attendees"]),_purpose:v["purpose"],_advisor_name:v["advisor_name"],_space_responsible:v["space_responsible"]});if(error)throw error;void qc.invalidateQueries({queryKey:["reservation-slots",spaceId]});return data;}} success={code=><><p className="font-semibold">Pedido enviado para análise!</p><p className="mt-1">Protocolo: <strong className="font-mono">{String(code??"")}</strong></p></>}/></div></div>}
  </section>
 </div>;
}

function MyBookings(){
 const [email,setEmail]=useState("");const [registration,setRegistration]=useState("");const [list,setList]=useState<any[]|null>(null);const [err,setErr]=useState<string|null>(null);const [busy,setBusy]=useState(false);
 async function load(){setBusy(true);const{data,error}=await db.rpc("my_space_bookings",{_email:email,_registration:registration});setBusy(false);if(error){setErr(errorMessage(error));return;}setErr(null);setList(data??[]);}
 async function cancel(code:string){if(!confirm("Cancelar esta solicitação?"))return;const{error}=await db.rpc("cancel_booking",{_code:code,_email:email});if(error){setErr(errorMessage(error));return;}await load();}
 return <div className="max-w-3xl"><p className="mb-3 text-sm text-muted-foreground">Consulte seus pedidos com o mesmo e-mail e matrícula usados no envio.</p><form className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[1fr_1fr_auto]" onSubmit={e=>{e.preventDefault();void load();}}><div className="grid gap-1"><Label htmlFor="mine-email" className="text-xs">E-mail</Label><Input id="mine-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="grid gap-1"><Label htmlFor="mine-registration" className="text-xs">Matrícula</Label><Input id="mine-registration" required value={registration} onChange={e=>setRegistration(e.target.value)}/></div><Button className="h-10 self-end" disabled={busy}>{busy?"Consultando…":"Consultar"}</Button></form>{err&&<p className="mt-3 text-sm text-destructive">{err}</p>}
 {list&&<div className="mt-4 space-y-2">{list.length===0&&<EmptyState title="Nenhuma solicitação encontrada"/>}{list.map(b=><div key={b.code} className="rounded-xl border border-border bg-card p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-[#1D2643]">{b.space_name}</p><StatusPill tone={b.status==="confirmado"?"ok":b.status==="pendente"?"warn":"off"}>{b.status}</StatusPill></div><p className="mt-1 text-sm text-muted-foreground">{fmtDateTime(b.starts_at)} – {fmtTime(b.ends_at)}</p><p className="mt-1 text-xs text-muted-foreground">{b.organization} · {b.activity} · {b.code}</p>{b.review_note&&<p className="mt-2 text-xs text-muted-foreground">Retorno: {b.review_note}</p>}{["pendente","confirmado"].includes(b.status)&&new Date(b.starts_at)>new Date()&&<Button size="sm" variant="outline" className="mt-3" onClick={()=>void cancel(b.code)}>Cancelar pedido</Button>}</div>)}</div>}
 </div>;
}
