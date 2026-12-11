import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, FileUp, Plus, Trash2, PackageOpen, ClipboardList, ShieldCheck } from "lucide-react";
import { PublicPage, PageHeader, Container } from "@/components/site/PublicPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase, errorMessage } from "@/lib/portal";
import { seo } from "@/lib/seo";
import { toast } from "sonner";

export const Route=createFileRoute("/materiais/")({
  head:()=>seo("Banco de Materiais","Solicite materiais de apoio para sua formação em Odontologia."),
  component:Page,
});
const db=supabase as any;
type Item={name:string;quantity:string;details:string};
const emptyItem=():Item=>({name:"",quantity:"1",details:""});

function Page(){
 const [modality,setModality]=useState("");
 const [proof,setProof]=useState<File|null>(null);
 const [items,setItems]=useState<Item[]>([emptyItem()]);
 const [done,setDone]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  const fd=new FormData(e.currentTarget);
  const name=String(fd.get("name")||"").trim();
  const email=String(fd.get("email")||"").trim().toLowerCase();
  const registration=String(fd.get("registration")||"").trim();
  const phone=String(fd.get("phone")||"").trim();
  const semester=String(fd.get("semester")||"").trim();
  const notes=String(fd.get("notes")||"").trim();
  if(!modality)return toast.error("Selecione sua modalidade de ingresso.");
  if(modality!=="ampla_concorrencia"&&!proof)return toast.error("Anexe o comprovante de ingresso.");
  if(items.some(i=>!i.name.trim()||!/^\d+$/.test(i.quantity)||Number(i.quantity)<1))return toast.error("Preencha o nome e a quantidade de todos os materiais.");
  setBusy(true);
  try{
   let proofPath:string|null=null;
   if(proof){
    if(proof.size>10*1024*1024)throw new Error("O arquivo deve ter no máximo 10 MB.");
    const ext=proof.name.split(".").pop()?.toLowerCase()||"file";
    const path=`proofs/${crypto.randomUUID()}.${ext}`;
    const {error}=await supabase.storage.from("student-proofs").upload(path,proof,{contentType:proof.type,upsert:false});
    if(error)throw error;
    proofPath=path;
   }
   const {data,error}=await db.from("material_requests").insert({
    student_name:name,email,registration,phone:phone||null,semester:semester||null,
    admission_type:modality,proof_path:proofPath,notes:notes||null,status:"recebido"
   }).select("id,protocol").single();
   if(error)throw error;
   const rows=items.map(i=>({request_id:data.id,material_name:i.name.trim(),quantity:Number(i.quantity),details:i.details.trim()||null}));
   const result=await db.from("material_request_items").insert(rows);
   if(result.error)throw result.error;
   setDone(data.protocol||data.id);
  }catch(err){toast.error(errorMessage(err));}
  finally{setBusy(false);}
 }
 return <PublicPage>
  <PageHeader eyebrow="Apoio ao estudante" title="Banco de Materiais" description="Conte o que você precisa para sua formação. A diretoria analisará sua solicitação de acordo com os critérios de prioridade e os materiais disponíveis."/>
  <Container className="py-8 sm:py-10">
   <div className="grid gap-4 md:grid-cols-3">
    <Info icon={<ShieldCheck/>} n="01" title="Prioridade transparente" text="PROUNI, SISU e ampla concorrência, nesta ordem."/>
    <Info icon={<ClipboardList/>} n="02" title="Informe suas necessidades" text="Liste os materiais e as quantidades de que precisa."/>
    <Info icon={<PackageOpen/>} n="03" title="Análise da diretoria" text="A equipe verifica o estoque e retorna sobre o atendimento."/>
   </div>
   <div className="mt-8 rounded-xl border border-border bg-card p-5 sm:p-7">
    {done?<div className="mx-auto max-w-xl py-8 text-center"><CheckCircle2 className="mx-auto size-10 text-success"/><h2 className="mt-4 text-2xl font-bold text-[#1D2643]">Solicitação recebida!</h2><p className="mt-2 text-sm text-muted-foreground">A diretoria irá analisar as informações e a disponibilidade dos materiais.</p><p className="mt-4 text-xs text-muted-foreground">Protocolo</p><p className="font-mono text-lg font-bold">{done}</p></div>:<>
     <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#43557E]">Solicitação de materiais</p><h2 className="mt-1 text-2xl font-bold text-[#1D2643]">Seus dados e materiais necessários</h2><p className="mt-2 text-sm text-muted-foreground">Preencha os campos abaixo. Os documentos comprobatórios serão tratados de forma reservada.</p></div>
     <form onSubmit={submit} className="mt-6 grid gap-6">
      <section className="grid gap-4"><h3 className="font-semibold text-[#1D2643]">1. Identificação do estudante</h3><div className="grid gap-4 sm:grid-cols-2">
       <Field label="Nome completo"><Input name="name" required maxLength={120}/></Field>
       <Field label="E-mail"><Input name="email" type="email" required maxLength={200}/></Field>
       <Field label="Matrícula"><Input name="registration" required maxLength={40}/></Field>
       <Field label="Telefone / WhatsApp"><Input name="phone" type="tel" maxLength={40}/></Field>
       <Field label="Período atual"><Input name="semester" placeholder="Ex.: 5º período"/></Field>
      </div></section>
      <div className="h-px bg-border"/>
      <section className="grid gap-4"><h3 className="font-semibold text-[#1D2643]">2. Modalidade de ingresso</h3><Field label="Selecione sua modalidade">
       <Select value={modality} onValueChange={v=>{setModality(v);setProof(null);}}><SelectTrigger><SelectValue placeholder="Escolha uma modalidade"/></SelectTrigger><SelectContent><SelectItem value="prouni">PROUNI · prioridade 1</SelectItem><SelectItem value="sisu">SISU · prioridade 2</SelectItem><SelectItem value="ampla_concorrencia">Ampla concorrência · prioridade 3</SelectItem></SelectContent></Select>
      </Field>
      {modality!=="ampla_concorrencia"&&modality&&<div className="rounded-lg border border-[#D9D2C6] bg-[#FAF7F1] p-4"><Label htmlFor="proof" className="font-semibold text-[#1D2643]">Comprovante de ingresso *</Label><p className="mt-1 text-sm text-muted-foreground">Envie uma declaração ou documento que comprove sua modalidade. Aceitamos foto (JPG, PNG) ou PDF, até 10 MB.</p><Input id="proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required className="mt-3 h-auto py-2" onChange={e=>setProof(e.target.files?.[0]??null)}/>{proof&&<p className="mt-2 text-xs text-[#43557E]">{proof.name}</p>}</div>}
      </section>
      <div className="h-px bg-border"/>
      <section className="grid gap-4"><div><h3 className="font-semibold text-[#1D2643]">3. Quais materiais você precisa?</h3><p className="mt-1 text-sm text-muted-foreground">Adicione todos os materiais desejados. A solicitação não garante disponibilidade.</p></div>
       {items.map((item,index)=><div key={index} className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-[1fr_110px_auto]"><Field label={`Material ${index+1}`}><Input value={item.name} placeholder="Nome do material" onChange={e=>setItems(a=>a.map((x,i)=>i===index?{...x,name:e.target.value}:x))} required/></Field><Field label="Quantidade"><Input type="number" min="1" max="100" value={item.quantity} onChange={e=>setItems(a=>a.map((x,i)=>i===index?{...x,quantity:e.target.value}:x))} required/></Field><div className="flex items-end">{items.length>1&&<Button type="button" variant="ghost" size="icon" aria-label="Remover material" onClick={()=>setItems(a=>a.filter((_,i)=>i!==index))}><Trash2 className="size-4 text-destructive"/></Button>}</div><div className="sm:col-span-3"><Field label="Detalhes (opcional)"><Input value={item.details} placeholder="Marca, tamanho, especificação ou observação" onChange={e=>setItems(a=>a.map((x,i)=>i===index?{...x,details:e.target.value}:x))}/></Field></div></div>)}
       <Button type="button" variant="outline" className="w-fit" onClick={()=>setItems(a=>[...a,emptyItem()])}><Plus className="mr-2 size-4"/>Adicionar outro material</Button>
      </section>
      <div className="h-px bg-border"/>
      <section><Field label="Observações adicionais"><Textarea name="notes" rows={3} placeholder="Conte um pouco mais sobre sua necessidade, se desejar."/></Field></section>
      <div className="rounded-lg bg-[#F5F6F8] p-4 text-sm text-[#43557E]">As solicitações serão analisadas conforme a ordem de prioridade informada e a disponibilidade do banco de materiais. A diretoria poderá atender total ou parcialmente ao pedido.</div>
      <Button type="submit" disabled={busy} className="h-12 w-full sm:w-fit">{busy?"Enviando solicitação…":"Enviar solicitação"}</Button>
     </form>
    </>}
   </div>
  </Container>
 </PublicPage>;
}
function Field({label,children}:{label:string;children:React.ReactNode}){return <div className="grid gap-1.5"><Label>{label}</Label>{children}</div>;}
function Info({icon,n,title,text}:{icon:React.ReactNode;n:string;title:string;text:string}){return <div className="rounded-xl border border-border bg-card p-4"><div className="flex items-center justify-between text-[#43557E]"><span className="[&>svg]:size-5">{icon}</span><span className="text-xs font-semibold">{n}</span></div><h3 className="mt-3 font-semibold text-[#1D2643]">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{text}</p></div>;}
