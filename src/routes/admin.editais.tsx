import { createFileRoute } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, FileText, ExternalLink, Eye, EyeOff, Search, Upload, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase, uploadMedia, logAction, errorMessage, fmtDate } from "@/lib/portal";
import { POST_CATEGORIES } from "@/lib/content-keys";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/editais")({ component: Page });
const db = supabase as any;
type Post = { id:string; title:string; body:string|null; category:string; published:boolean; published_at:string; deadline:string|null; attachment_url:string|null; image_url:string|null; link_url:string|null; created_at:string };
type Draft = Partial<Post> & { title:string; category:string; published:boolean; published_at:string; deadline:string; attachment_url:string; image_url:string; link_url:string };
const blank = ():Draft => ({title:"",body:"",category:"Comunicado",published:false,published_at:new Date().toISOString().slice(0,10),deadline:"",attachment_url:"",image_url:"",link_url:""});

function Page() {
  const qc=useQueryClient();
  const [edit,setEdit]=useState<Draft|null>(null);
  const [busy,setBusy]=useState(false);
  const [term,setTerm]=useState("");
  const [attachment,setAttachment]=useState<File|null>(null);
  const [image,setImage]=useState<File|null>(null);
  const posts=useQuery({queryKey:["admin","posts"],queryFn:async()=>{const{data,error}=await db.from("posts").select("*").order("created_at",{ascending:false});if(error)throw error;return data as Post[]}});
  const filtered=(posts.data??[]).filter(p=>`${p.title} ${p.body??""} ${p.category}`.toLowerCase().includes(term.toLowerCase()));
  async function refresh(){await qc.invalidateQueries({queryKey:["admin","posts"]});await qc.invalidateQueries({queryKey:["posts"]});await qc.invalidateQueries({queryKey:["home-posts"]});}
  function openNew(){setAttachment(null);setImage(null);setEdit(blank());}
  function openEdit(p:Post){setAttachment(null);setImage(null);setEdit({...p,deadline:p.deadline??"",published_at:p.published_at?.slice(0,10)??new Date().toISOString().slice(0,10),attachment_url:p.attachment_url??"",image_url:p.image_url??"",link_url:p.link_url??""});}
  async function save(){
    if(!edit?.title?.trim())return void toast.error("Informe o título da publicação.");
    setBusy(true);
    try{
      let attachmentUrl=edit.attachment_url||null;
      let imageUrl=edit.image_url||null;
      if(attachment)attachmentUrl=await uploadMedia(attachment,"posts/documentos");
      if(image)imageUrl=await uploadMedia(image,"posts/imagens");
      const publishedAt=edit.published_at?new Date(`${edit.published_at}T12:00:00`).toISOString():new Date().toISOString();
      const payload={title:edit.title.trim(),body:edit.body?.trim()||null,category:edit.category||"Comunicado",published:!!edit.published,published_at:publishedAt,deadline:edit.deadline?new Date(`${edit.deadline}T12:00:00`).toISOString().slice(0,10):null,attachment_url:attachmentUrl,image_url:imageUrl,link_url:edit.link_url?.trim()||null};
      const result=edit.id?await db.from("posts").update(payload).eq("id",edit.id):await db.from("posts").insert(payload);
      if(result.error)throw result.error;
      await logAction(edit.id?"editou":"cadastrou","publicação",payload.title);
      toast.success(edit.published?"Publicação salva e publicada.":"Publicação salva como rascunho.");
      setEdit(null);setAttachment(null);setImage(null);await refresh();
    }catch(e){toast.error(errorMessage(e));}finally{setBusy(false);}
  }
  async function togglePublished(p:Post){
    const next=!p.published;
    const{error}=await db.from("posts").update({published:next,published_at:next?new Date().toISOString():p.published_at}).eq("id",p.id);
    if(error)return void toast.error(errorMessage(error));
    await logAction(next?"publicou":"retirou do ar","publicação",p.title);
    toast.success(next?"Publicação disponível no portal.":"Publicação retirada do portal.");await refresh();
  }
  async function remove(p:Post){
    if(!confirm(`Excluir definitivamente "${p.title}"?`))return;
    const{error}=await db.from("posts").delete().eq("id",p.id);
    if(error)return void toast.error(errorMessage(error));
    await logAction("excluiu","publicação",p.title);toast.success("Publicação excluída.");await refresh();
  }
  return <div className="mx-auto max-w-6xl space-y-6 pb-8">
    <header className="relative overflow-hidden rounded-2xl bg-[#1D2643] px-5 py-6 text-white shadow-[0_12px_30px_rgba(29,38,67,.12)] sm:px-8 sm:py-8"><div className="pointer-events-none absolute -right-8 -top-16 size-56 rounded-full border border-white/10"/><div className="pointer-events-none absolute -right-1 -top-9 size-36 rounded-full border border-white/10"/><div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#C7D2E8]">ELO · Painel administrativo</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-[34px]">Editais e comunicados</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">Cadastre publicações oficiais, anexe documentos e gerencie o que aparece no portal público.</p></div>
      <Button onClick={openNew} className="w-full sm:w-auto"><Plus className="mr-2 size-4"/>Nova publicação</Button>
      </div></header>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Total de publicações" value={posts.data?.length??0}/><Metric label="Publicadas" value={(posts.data??[]).filter(p=>p.published).length}/><Metric label="Rascunhos" value={(posts.data??[]).filter(p=>!p.published).length}/></div>
    <section className="overflow-hidden rounded-2xl border border-[#E3E7EF] bg-white shadow-[0_4px_18px_rgba(24,33,59,.045)]">
      <div className="border-b border-[#EDF0F4] p-4 sm:p-5"><div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Buscar por título, conteúdo ou categoria..." className="pl-9"/></div></div>
      <div className="divide-y divide-[#EDF0F4]">
        {posts.isLoading?<p className="p-8 text-center text-sm text-muted-foreground">Carregando publicações...</p>:posts.isError?<p className="p-8 text-center text-sm text-destructive">Não foi possível carregar as publicações. Atualize a página e tente novamente.</p>:filtered.length===0?<div className="p-10 text-center"><FileText className="mx-auto size-8 text-[#9AA3B4]"/><p className="mt-3 font-semibold text-[#263452]">{term?"Nenhum resultado encontrado":"Nenhuma publicação cadastrada"}</p><p className="mt-1 text-sm text-muted-foreground">Crie a primeira publicação para exibi-la na página pública de Editais e Comunicados.</p></div>:filtered.map(p=><article key={p.id} className="flex flex-col gap-4 p-4 transition-colors hover:bg-[#FAFBFD] sm:flex-row sm:items-center sm:p-5">
          <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#EEF1F7] text-[#43557E]">{p.image_url?<img src={p.image_url} alt="" className="size-12 rounded-xl object-cover"/>:<FileText className="size-6"/>}</div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#EEF1F7] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#43557E]">{p.category}</span><span className={p.published?"rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700":"rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700"}>{p.published?"Publicada":"Rascunho"}</span></div><h2 className="mt-2 truncate font-semibold text-[#1D2643]">{p.title}</h2><p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.body||"Sem descrição."}</p><p className="mt-1 text-xs text-muted-foreground">Data: {fmtDate(p.published_at)}{p.deadline? ` · Prazo: ${fmtDate(p.deadline)}`:""}</p></div>
          <div className="flex flex-wrap gap-2 sm:justify-end"><Button size="sm" variant="outline" onClick={()=>openEdit(p)}><Pencil className="mr-1.5 size-3.5"/>Editar</Button><Button size="sm" variant="outline" onClick={()=>void togglePublished(p)}>{p.published?<><EyeOff className="mr-1.5 size-3.5"/>Retirar</>:<><Eye className="mr-1.5 size-3.5"/>Publicar</>}</Button><Button size="sm" variant="ghost" onClick={()=>void remove(p)} aria-label="Excluir publicação"><Trash2 className="size-4 text-destructive"/></Button></div>
        </article>)}
      </div>
    </section>
    <Dialog open={!!edit} onOpenChange={open=>{if(!open){setEdit(null);setAttachment(null);setImage(null);}}}><DialogContent page className="max-h-[92vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>{edit?.id?"Editar publicação":"Nova publicação"}</DialogTitle></DialogHeader>{edit&&<div className="grid gap-4">
      <Field label="Título *"><Input value={edit.title??""} maxLength={180} onChange={e=>setEdit({...edit,title:e.target.value})} placeholder="Ex.: Edital de seleção — Liga Acadêmica"/></Field>
      <Field label="Categoria"><Select value={edit.category??"Comunicado"} onValueChange={v=>setEdit({...edit,category:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{POST_CATEGORIES.map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></Field>
      <Field label="Texto / descrição"><Textarea rows={4} value={edit.body??""} onChange={e=>setEdit({...edit,body:e.target.value})} placeholder="Escreva as informações importantes, orientações e prazos..."/></Field>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Data da publicação"><Input type="date" value={edit.published_at??""} onChange={e=>setEdit({...edit,published_at:e.target.value})}/></Field><Field label="Prazo final (opcional)"><Input type="date" value={edit.deadline??""} onChange={e=>setEdit({...edit,deadline:e.target.value})}/></Field></div>
      <Field label="Link externo (opcional)"><Input type="url" value={edit.link_url??""} onChange={e=>setEdit({...edit,link_url:e.target.value})} placeholder="https://..."/></Field>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Anexar documento (PDF ou arquivo)"><label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-input px-3 text-sm text-muted-foreground"><Upload className="size-4"/><span className="min-w-0 flex-1 truncate">{attachment?.name??(edit.attachment_url?"Documento já anexado":"Escolher arquivo")}</span><input type="file" className="sr-only" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" onChange={e=>setAttachment(e.target.files?.[0]??null)}/></label>{edit.attachment_url&&<a href={edit.attachment_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-[#43557E] hover:underline">Abrir documento atual <ExternalLink className="size-3"/></a>}</Field>
      <Field label="Imagem (opcional)"><label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-input px-3 text-sm text-muted-foreground"><ImageIcon className="size-4"/><span className="min-w-0 flex-1 truncate">{image?.name??(edit.image_url?"Imagem já anexada":"Escolher imagem")}</span><input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={e=>setImage(e.target.files?.[0]??null)}/></label></Field></div>
      <label className="flex items-center gap-2 rounded-lg bg-[#F5F6F9] p-3 text-sm font-medium text-[#263452]"><input type="checkbox" checked={!!edit.published} onChange={e=>setEdit({...edit,published:e.target.checked})} className="size-4"/> Publicar no portal assim que salvar</label>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="outline" onClick={()=>setEdit(null)}>Cancelar</Button><Button disabled={busy} onClick={()=>void save()}>{busy?"Salvando...":"Salvar publicação"}</Button></div>
    </div>}</DialogContent></Dialog>
  </div>;
}
function Field({label,children}:{label:string;children:ReactNode}){return <div className="grid gap-1.5"><Label>{label}</Label>{children}</div>}
function Metric({label,value}:{label:string;value:number}){return <div className="rounded-2xl border border-[#E7EAF0] bg-white p-4 shadow-[0_3px_12px_rgba(24,33,59,.035)]"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-bold tabular-nums text-[#1D2643]">{value}</p></div>}
