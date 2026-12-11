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
function Page() {
 return <PublicPage>
  <section className="bg-[#1D2643] text-white"><Container className="py-8 sm:py-10">
   <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">ELO · espaços acadêmicos</p>
   <h1 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-[-.045em] sm:text-4xl">Solicite um espaço para sua atividade.</h1>
   <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">Conte o que você vai realizar. A diretoria avaliará a solicitação e definirá a sala ou o laboratório adequado.</p>
  </Container></section>
  <Container className="py-6 sm:py-8"><Tabs defaultValue="solicitar">
   <TabsList className="grid h-auto w-full max-w-md grid-cols-2"><TabsTrigger value="solicitar" className="py-2.5">Solicitar espaço</TabsTrigger><TabsTrigger value="minhas" className="py-2.5">Minhas solicitações</TabsTrigger></TabsList>
   <TabsContent value="solicitar" className="mt-6"><ReservationRequest/></TabsContent>
   <TabsContent value="minhas" className="mt-6"><MyBookings/></TabsContent>
  </Tabs></Container>
 </PublicPage>;
}

function getTomorrowLocalDate(){
 const date=new Date();
 date.setDate(date.getDate()+1);
 const year=date.getFullYear();
 const month=String(date.getMonth()+1).padStart(2,"0");
 const day=String(date.getDate()).padStart(2,"0");
 return year+"-"+month+"-"+day;
}

function ReservationRequest(){
 const [sent,setSent]=useState(false);
 return <section className="mx-auto max-w-3xl">
  <div className="mb-5 rounded-xl border border-[#D7DDE8] bg-[#F7F8FA] p-4">
   <p className="font-semibold text-[#1D2643]">Como funciona?</p>
   <p className="mt-1 text-sm leading-6 text-muted-foreground">Você informa a atividade, a data, o horário desejado e os detalhes. A equipe do Centro Acadêmico analisará o pedido, escolherá o ambiente adequado e retornará com a confirmação da sala ou laboratório.</p>
  </div>
  <SignupForm submitLabel="Enviar solicitação" extras={[
   {name:"activity",label:"O que será realizado?",type:"select",required:true,options:[{value:"palestra",label:"Palestra"},{value:"hands-on",label:"Hands-on / atividade prática"},{value:"estudos",label:"Grupo de estudos"},{value:"reuniao",label:"Reunião de liga acadêmica"},{value:"outro",label:"Outra atividade"}]},
   {name:"preferred_date",label:"Data desejada",type:"date",required:true,defaultValue:getTomorrowLocalDate()},
   {name:"preferred_time",label:"Horário desejado",type:"time",required:true,defaultValue:"09:00"},
   {name:"attendees",label:"Quantidade de pessoas",type:"counter",required:true,min:0,max:200},
   {name:"purpose",label:"Descreva a atividade e a estrutura necessária",type:"textarea",required:true},
   {name:"organization",label:"Qual liga acadêmica?",type:"select",required:true,options:[{value:"LIOPED",label:"LIOPED"},{value:"LIOG",label:"LIOG"},{value:"LAIMP",label:"LAIMP"},{value:"LEROD",label:"LEROD"},{value:"LADOR",label:"LADOR"},{value:"LIASBC",label:"LIASBC"},{value:"LAATO",label:"LAATO"},{value:"LAHOF",label:"LAHOF"},{value:"LIACO",label:"LIACO"},{value:"LAORTO",label:"LAORTO"}]},
   {name:"advisor_name",label:"Professor(a) orientador(a)",required:true},
   {name:"space_responsible",label:"Responsável pela atividade",required:true}
  ]} onSubmit={async v=>{
   const{data,error}=await db.rpc("submit_space_request",{_name:v.name,_email:v.email,_registration:v.registration,_phone:v.phone,_organization:v["organization"],_activity:v["activity"],_attendees:Number(v["attendees"]),_purpose:v["purpose"],_advisor_name:v["advisor_name"],_space_responsible:v["space_responsible"],_preferred_date:v["preferred_date"],_preferred_time:v["preferred_time"]});
   if(error)throw error;return data;
  }} success={code=><><p className="font-semibold">Solicitação enviada para análise!</p><p className="mt-1">Protocolo: <strong className="font-mono">{String(code??"")}</strong></p><p className="mt-2">A diretoria definirá o ambiente e entrará em contato para informar a sala ou laboratório e confirmar o agendamento.</p></>}/>
 </section>;
}

function MyBookings(){
 const [email,setEmail]=useState("");const [registration,setRegistration]=useState("");const [list,setList]=useState<any[]|null>(null);const [err,setErr]=useState<string|null>(null);const [busy,setBusy]=useState(false);
 async function load(){setBusy(true);const{data,error}=await db.rpc("my_space_bookings",{_email:email,_registration:registration});setBusy(false);if(error){setErr(errorMessage(error));return;}setErr(null);setList(data??[]);}
 async function cancel(code:string){if(!confirm("Cancelar esta solicitação?"))return;const{error}=await db.rpc("cancel_booking",{_code:code,_email:email});if(error){setErr(errorMessage(error));return;}await load();}
 return <div className="max-w-3xl"><p className="mb-3 text-sm text-muted-foreground">Consulte seus pedidos com o mesmo e-mail e matrícula usados no envio.</p><form className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[1fr_1fr_auto]" onSubmit={e=>{e.preventDefault();void load();}}><div className="grid gap-1"><Label htmlFor="mine-email" className="text-xs">E-mail</Label><Input id="mine-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="grid gap-1"><Label htmlFor="mine-registration" className="text-xs">Matrícula</Label><Input id="mine-registration" required value={registration} onChange={e=>setRegistration(e.target.value)}/></div><Button className="h-10 self-end" disabled={busy}>{busy?"Consultando…":"Consultar"}</Button></form>{err&&<p className="mt-3 text-sm text-destructive">{err}</p>}
 {list&&<div className="mt-4 space-y-2">{list.length===0&&<EmptyState title="Nenhuma solicitação encontrada"/>}{list.map(b=><div key={b.code} className="rounded-xl border border-border bg-card p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-[#1D2643]">{b.space_name}</p><StatusPill tone={b.status==="confirmado"?"ok":b.status==="pendente"?"warn":"off"}>{b.status}</StatusPill></div><p className="mt-1 text-sm text-muted-foreground">{b.starts_at?fmtDateTime(b.starts_at):"Data a definir"}{b.ends_at?" – "+fmtTime(b.ends_at):""}</p><p className="mt-1 text-xs text-muted-foreground">{b.organization} · {b.activity} · {b.code}</p>{b.review_note&&<p className="mt-2 text-xs text-muted-foreground">Retorno: {b.review_note}</p>}{["pendente","confirmado"].includes(b.status)&&new Date(b.starts_at)>new Date()&&<Button size="sm" variant="outline" className="mt-3" onClick={()=>void cancel(b.code)}>Cancelar pedido</Button>}</div>)}</div>}
 </div>;
}
