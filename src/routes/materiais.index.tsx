import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Plus, Trash2, Package } from "lucide-react";
import { PublicPage, Container } from "@/components/site/PublicPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase, errorMessage } from "@/lib/portal";
import { seo } from "@/lib/seo";
import { toast } from "sonner";


export const Route=createFileRoute("/materiais/")({
  head:()=>seo("Banco de Materiais","Solicite materiais de apoio para sua formação em Odontologia."),
  component:Page,
});
const db=supabase as any;
type Item={name:string;quantity:string};
const emptyItem=():Item=>({name:"",quantity:"1"});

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
  if(!modality)return void toast.error("Selecione sua modalidade de ingresso.");
  if(modality!=="ampla_concorrencia"&&!proof)return void toast.error("Anexe o comprovante de ingresso.");
  if(items.some(i=>!i.name.trim()||!/^\\d+$/.test(i.quantity)||Number(i.quantity)<1))return void toast.error("Informe o material e a quantidade.");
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
   const {data,error}=await db.rpc("submit_material_request",{
    _student_name:name,_email:email,_registration:registration,_phone:null,
    _semester:null,_admission_type:modality,_proof_path:proofPath,
    _notes:null,_items:items.map(i=>({name:i.name.trim(),quantity:Number(i.quantity),details:null}))
   });
   if(error)throw error;
   setDone(data?.[0]?.protocol||"Recebido");
  }catch(err){toast.error(errorMessage(err));}
  finally{setBusy(false);}
 }

 return <PublicPage>
  <section className="w-full bg-white p-0"><div className="grid w-full overflow-hidden bg-[#1D2643] text-white md:grid-cols-[.88fr_1.12fr]"><div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
   <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#B9C7E0]">Apoio ao estudante</p>
   <h1 className="mt-2 text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">Banco de Materiais</h1>
   <p className="mt-2 max-w-xl text-sm text-white/75">Peça os materiais que precisa para sua formação. É rápido e a diretoria analisa seu pedido.</p>
  </div><div className="relative flex min-h-[150px] items-center justify-center overflow-hidden bg-[#31487A] px-6 py-8 text-center sm:min-h-[190px]"><div className="absolute -right-12 -top-16 size-56 rounded-full border border-white/10"></div><div className="absolute -bottom-20 -left-10 size-48 rounded-full border border-white/10"></div><div className="relative"><p className="text-[10px] font-bold uppercase tracking-[.28em] text-white/55">CENTRO ACADÊMICO</p><p className="mt-2 text-5xl font-extrabold tracking-[-.08em] text-white sm:text-6xl">ELO</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-[.2em] text-white/65">Odontologia · AFYA UNIGRANRIO</p></div></div></div></section>
  <Container className="max-w-3xl bg-[#F7F5F0] py-6 sm:py-8">
   <div className="rounded-md border border-[#1D2643]/10 bg-white p-4 sm:p-6">
    {done?<div className="py-7 text-center"><CheckCircle2 className="mx-auto size-10 text-success"/><h2 className="mt-3 text-xl font-bold text-[#1D2643]">Pedido enviado!</h2><p className="mt-2 text-sm text-muted-foreground">A diretoria vai analisar sua solicitação.</p><p className="mt-3 text-xs text-muted-foreground">Protocolo</p><p className="font-mono text-lg font-bold">{done}</p></div>:<>
     <div className="mb-5"><h2 className="text-lg font-bold text-[#1D2643]">Preencha seus dados</h2><p className="text-xs text-muted-foreground">Campos com * são obrigatórios.</p></div>
     <form onSubmit={submit} className="grid gap-5">
      <section className="grid gap-3">
       <Field label="Nome completo *"><Input name="name" required maxLength={120} placeholder="Seu nome"/></Field>
       <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Matrícula *"><Input name="registration" required maxLength={40} placeholder="Sua matrícula"/></Field>
        <Field label="E-mail *"><Input name="email" type="email" required maxLength={200} placeholder="seuemail@exemplo.com"/></Field>
       </div>
      </section>
      <section className="grid gap-2">
       <Field label="Modalidade de ingresso *">
        <Select value={modality} onValueChange={v=>{setModality(v);setProof(null);}}>
         <SelectTrigger><SelectValue placeholder="Selecione"/></SelectTrigger>
         <SelectContent><SelectItem value="prouni">PROUNI</SelectItem><SelectItem value="sisu">SISU</SelectItem><SelectItem value="ampla_concorrencia">Ampla concorrência</SelectItem></SelectContent>
        </Select>
       </Field>
       {modality!== "ampla_concorrencia"&&modality&&<div className="rounded-lg bg-[#F5F6F8] p-3">
        <Label htmlFor="proof" className="text-sm font-semibold text-[#1D2643]">Comprovante de ingresso *</Label>
        <p className="mt-1 text-xs text-muted-foreground">Foto ou PDF · até 10 MB</p>
        <Input id="proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required className="mt-2 h-auto py-2 text-xs" onChange={e=>setProof(e.target.files?.[0]??null)}/>
        {proof&&<p className="mt-1 truncate text-xs text-[#43557E]">{proof.name}</p>}
       </div>}
      </section>
      <section className="grid gap-3">
       <div><h3 className="text-sm font-bold text-[#1D2643]">Quais materiais você precisa?</h3><p className="text-xs text-muted-foreground">Adicione um ou mais itens.</p></div>
       {items.map((item,index)=><div key={index} className="grid grid-cols-[1fr_86px_auto] items-end gap-2">
        <Field label={index===0?"Material *":`Material ${index+1} *`}><Input value={item.name} placeholder="Nome do material" onChange={e=>setItems(a=>a.map((x,i)=>i===index?{...x,name:e.target.value}:x))} required/></Field>
        <Field label="Qtd. *"><Input type="number" min="1" max="100" value={item.quantity} onChange={e=>setItems(a=>a.map((x,i)=>i===index?{...x,quantity:e.target.value}:x))} required/></Field>
        {items.length>1&&<Button type="button" variant="ghost" size="icon" aria-label="Remover item" className="mb-0.5" onClick={()=>setItems(a=>a.filter((_,i)=>i!==index))}><Trash2 className="size-4 text-destructive"/></Button>}
       </div>)}
       <Button type="button" variant="outline" size="sm" className="w-fit" onClick={()=>setItems(a=>[...a,emptyItem()])}><Plus className="mr-1 size-4"/>Adicionar material</Button>
      </section>
      <div className="rounded-lg bg-[#F5F6F8] p-3 text-xs text-muted-foreground"><Package className="mr-1 inline size-3.5"/> O atendimento depende da análise e da disponibilidade dos materiais.</div>
      <Button type="submit" disabled={busy} className="h-11 w-full sm:w-auto">{busy?"Enviando…":"Enviar pedido"}</Button>
     </form>
    </>}
   </div>
  </Container>
 </PublicPage>;
}
function Field({label,children}:{label:string;children:React.ReactNode}){return <div className="grid gap-1"><Label className="text-xs">{label}</Label>{children}</div>;}
