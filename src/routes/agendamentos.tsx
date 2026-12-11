import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, CalendarDays, Clock3, FlaskConical, Users } from "lucide-react";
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
  head: () => seo("Reservas de espaços", "Solicite a reserva de salas e laboratórios para atividades acadêmicas e ações das ligas da AFYA UNIGRANRIO."),
  component: Page,
});
const db = supabase as any;
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

function Page() {
  return <PublicPage>
    <section className="bg-[#1D2643] text-white"><Container className="py-10 sm:py-14">
      <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">Espaços acadêmicos</p>
      <h1 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-.045em] sm:text-5xl">Reserve um espaço para sua atividade.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">Consulte a disponibilidade e solicite a reserva de salas e laboratórios para reuniões, aulas práticas e atividades das ligas acadêmicas.</p>
    </Container></section>
    <Container className="py-8 sm:py-10"><Tabs defaultValue="solicitar">
      <TabsList><TabsTrigger value="solicitar">Solicitar reserva</TabsTrigger><TabsTrigger value="minhas">Minhas solicitações</TabsTrigger></TabsList>
      <TabsContent value="solicitar" className="mt-7"><ReservationRequest /></TabsContent>
      <TabsContent value="minhas" className="mt-7"><MyBookings /></TabsContent>
    </Tabs></Container>
  </PublicPage>;
}

function ReservationRequest() {
  const qc = useQueryClient();
  const spaces = useQuery({ queryKey: ["reservation-spaces"], queryFn: async () => { const {data,error}=await db.from("reservation_spaces").select("*").eq("active",true).order("kind").order("name"); if(error) throw error; return data ?? []; } });
  const [spaceId,setSpaceId]=useState(""); const [day,setDay]=useState<Date>(); const [slotId,setSlotId]=useState("");
  const slots=useQuery({queryKey:["reservation-slots",spaceId],enabled:!!spaceId,queryFn:async()=>{const {data,error}=await db.from("availability_slots").select("*").eq("space_id",spaceId).gte("starts_at",new Date().toISOString()).order("starts_at");if(error)throw error;return data??[];}});
  const byDay=useMemo(()=>{const m=new Map<string,any[]>();for(const s of slots.data??[]){const k=dayKey(new Date(s.starts_at));m.set(k,[...(m.get(k)??[]),s]);}return m;},[slots.data]);
  const availableDays=[...byDay.entries()].filter(([,a])=>a.some(s=>!s.blocked&&s.booked_count<s.capacity)).map(([k])=>new Date(k+"T12:00:00"));
  const space=spaces.data?.find((s:any)=>s.id===spaceId); const slot=slots.data?.find((s:any)=>s.id===slotId); const daySlots=day?byDay.get(dayKey(day))??[]:[];
  if(spaces.isLoading)return <p className="py-8 text-sm text-muted-foreground">Carregando espaços…</p>;
  if(!spaces.data?.length)return <EmptyState title="Espaços em organização" text="A diretoria ainda está cadastrando os espaços disponíveis para reserva. Volte em breve." />;
  return <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr]">
    <div><div className="flex items-center gap-2"><Building2 className="size-5 text-[#43557E]"/><h2 className="text-xl font-bold text-[#1D2643]">1. Escolha o espaço</h2></div>
      <div className="mt-4 grid gap-3">{spaces.data.map((s:any)=><button key={s.id} onClick={()=>{setSpaceId(s.id);setDay(undefined);setSlotId("");}} className={`rounded-xl border p-4 text-left transition ${spaceId===s.id?"border-[#31487A] bg-[#F3F5F9] ring-1 ring-[#31487A]":"border-border bg-card hover:border-[#9AA8C4]"}`}>
        <div className="flex items-start gap-3"><span className="rounded-lg bg-[#EEF1F7] p-2 text-[#31487A]">{s.kind==="laboratorio"?<FlaskConical className="size-5"/>:<Building2 className="size-5"/>}</span><span className="min-w-0 flex-1"><span className="block font-semibold text-[#1D2643]">{s.name}</span><span className="mt-1 block text-xs text-muted-foreground">{s.kind==="laboratorio"?"Laboratório":"Sala"}{s.location?" · "+s.location:""}</span>{s.description&&<span className="mt-2 block text-sm text-muted-foreground">{s.description}</span>}{s.capacity&&<span className="mt-2 flex items-center gap-1 text-xs text-muted-foreground"><Users className="size-3"/>Capacidade: {s.capacity} pessoas</span>}</span></div>
      </button>)}</div>
      {space?.rules&&<div className="mt-4 rounded-lg bg-[#F7F5F0] p-4"><p className="text-xs font-bold uppercase tracking-wider text-[#43557E]">Orientações de uso</p><p className="mt-2 whitespace-pre-line text-sm text-[#43557E]">{space.rules}</p></div>}
    </div>
    <div><div className="flex items-center gap-2"><CalendarDays className="size-5 text-[#43557E]"/><h2 className="text-xl font-bold text-[#1D2643]">2. Escolha data e horário</h2></div>
      {!spaceId?<div className="mt-4"><EmptyState title="Selecione um espaço" text="A disponibilidade aparecerá depois que você escolher uma sala ou laboratório."/></div>:<div className="mt-4 grid gap-5 md:grid-cols-[auto_1fr]">
        <div className="rounded-xl border border-border bg-card p-3"><Calendar mode="single" selected={day} onSelect={d=>{setDay(d);setSlotId("");}} modifiers={{available:availableDays}} modifiersClassNames={{available:"font-bold text-primary underline underline-offset-4"}} disabled={d=>!byDay.has(dayKey(d))}/><p className="px-3 pb-2 text-xs text-muted-foreground">Dias destacados têm horários livres.</p></div>
        <div className="min-w-0">{!day?<EmptyState title="Selecione uma data" text="Escolha um dia disponível no calendário."/>:<><h3 className="font-semibold text-[#1D2643]">{fmtDate(day.toISOString())}</h3><div className="mt-3 grid gap-2">{daySlots.map((s:any)=>{const full=s.blocked||s.booked_count>=s.capacity;return <button key={s.id} disabled={full} onClick={()=>setSlotId(s.id)} className={`rounded-lg border p-3 text-left ${slotId===s.id?"border-[#31487A] bg-[#F3F5F9]":"border-border"} disabled:opacity-50`}><span className="flex items-center justify-between gap-2 text-sm font-semibold text-[#1D2643]"><span className="flex items-center gap-2"><Clock3 className="size-4"/>{fmtTime(s.starts_at)} – {fmtTime(s.ends_at)}</span>{full?<StatusPill tone="off">Indisponível</StatusPill>:<StatusPill tone="ok">Disponível</StatusPill>}</span></button>;})}</div></>}</div>
      </div>}
      {slot&&<div className="mt-7 rounded-xl border border-border bg-card p-5"><p className="text-xs font-bold uppercase tracking-wider text-[#43557E]">3. Dados da solicitação</p><h3 className="mt-2 text-lg font-bold text-[#1D2643]">{space.name}</h3><p className="mt-1 text-sm text-muted-foreground">{fmtDateTime(slot.starts_at)} – {fmtTime(slot.ends_at)}</p>
        <div className="mt-5"><SignupForm submitLabel="Enviar solicitação" extras={[{name:"organization",label:"Liga acadêmica / organização responsável",required:true},{name:"activity",label:"Tipo de atividade",required:true},{name:"attendees",label:"Quantidade de participantes",type:"number",required:true,min:1,max:space.capacity??300},{name:"purpose",label:"Descrição e necessidade da atividade",type:"textarea",required:true}]} onSubmit={async v=>{const {data,error}=await db.rpc("submit_space_booking",{_slot_id:slot.id,_name:v.name,_email:v.email,_registration:v.registration,_phone:v.phone,_organization:v.organization,_activity:v.activity,_attendees:Number(v.attendees),_purpose:v.purpose});if(error)throw error;void qc.invalidateQueries({queryKey:["reservation-slots",spaceId]});return data;}} success={code=><><p className="font-semibold">Solicitação enviada para análise da diretoria.</p><p className="mt-1">Código de acompanhamento: <strong className="font-mono">{String(code??"")}</strong>. Guarde esse código.</p></>}/></div>
      </div>}
    </div>
  </div>;
}

function MyBookings(){
  const [email,setEmail]=useState("");const [registration,setRegistration]=useState("");const [list,setList]=useState<any[]|null>(null);const [err,setErr]=useState<string|null>(null);const [busy,setBusy]=useState(false);
  async function load(){setBusy(true);const {data,error}=await db.rpc("my_space_bookings",{_email:email,_registration:registration});setBusy(false);if(error){setErr(errorMessage(error));return;}setErr(null);setList(data??[]);}
  async function cancel(code:string){if(!confirm("Cancelar esta solicitação?"))return;const {error}=await db.rpc("cancel_booking",{_code:code,_email:email});if(error){setErr(errorMessage(error));return;}await load();}
  return <div className="max-w-3xl"><p className="mb-4 text-sm text-muted-foreground">Informe o mesmo e-mail e matrícula usados na solicitação para consultar o andamento.</p><form className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-[1fr_1fr_auto]" onSubmit={e=>{e.preventDefault();void load();}}><div className="grid gap-1.5"><Label htmlFor="mine-email">E-mail</Label><Input id="mine-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="grid gap-1.5"><Label htmlFor="mine-registration">Matrícula</Label><Input id="mine-registration" required value={registration} onChange={e=>setRegistration(e.target.value)}/></div><Button className="h-11" disabled={busy}>{busy?"Consultando…":"Consultar"}</Button></form>{err&&<p className="mt-3 text-sm text-destructive">{err}</p>}
    {list&&<div className="mt-5 space-y-3">{list.length===0&&<EmptyState title="Nenhuma solicitação encontrada"/>}{list.map(b=><div key={b.code} className="rounded-xl border border-border bg-card p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-[#1D2643]">{b.space_name}</p><StatusPill tone={b.status==="confirmado"?"ok":b.status==="pendente"?"warn":"off"}>{b.status}</StatusPill></div><p className="mt-1 text-sm text-muted-foreground">{fmtDateTime(b.starts_at)} – {fmtTime(b.ends_at)}</p><p className="mt-1 text-xs text-muted-foreground">{b.organization} · {b.activity} · Código {b.code}</p>{["pendente","confirmado"].includes(b.status)&&new Date(b.starts_at)>new Date()&&<Button size="sm" variant="outline" className="mt-3" onClick={()=>void cancel(b.code)}>Cancelar solicitação</Button>}</div>)}</div>}
  </div>;
}
