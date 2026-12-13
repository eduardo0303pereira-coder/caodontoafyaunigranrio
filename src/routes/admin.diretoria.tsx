import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, UserX, Crown, Loader2, Users, Search, LockKeyhole, UserCheck, Clock3, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/portal";
import { useStaff } from "@/lib/use-admin";

export const Route = createFileRoute("/admin/diretoria")({ component: Page });

type Position = "presidente" | "secretario" | "diretor";
type StaffMember = {
  role_id: string; user_id: string; email: string; role: string;
  permissions: string[]; created_at: string; staff_position: Position;
};
type AccessRequest = { user_id: string; email: string; requested_at: string; status: string };
const POSITIONS: { value: Position; label: string; description: string }[] = [
  { value: "presidente", label: "Presidência", description: "Controle total do portal e da equipe." },
  { value: "secretario", label: "Secretário", description: "Acompanha e administra as demandas e solicitações." },
  { value: "diretor", label: "Diretor", description: "Publica eventos, editais e conteúdos de comunicação." },
];
const PORTAL_OWNER_ID = "ac703542-1cf2-431b-9c97-8f2bbabf4d2f";
const effectivePosition = (member: StaffMember): Position =>
  member.user_id === PORTAL_OWNER_ID ? "presidente" : member.staff_position;
const positionLabel = (position: Position) => POSITIONS.find(p => p.value === position)?.label ?? "Diretor";

function Page() {
  const staff = useStaff();
  const isPresident = staff.position === "presidente";
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [choices, setChoices] = useState<Record<string, Position>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const members = useQuery({
    queryKey: ["admin", "staff-access"],
    enabled: isPresident,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_staff_access");
      if (error) throw error;
      return (data ?? []) as StaffMember[];
    },
  });
  const requests = useQuery({
    queryKey: ["admin", "staff-access-requests"],
    enabled: isPresident,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_staff_access_requests");
      if (error) throw error;
      return (data ?? []) as AccessRequest[];
    },
  });

  async function approve(request: AccessRequest) {
    const selectedPosition = choices[request.user_id] ?? "diretor";
    setBusyId(request.user_id); setNotice(null);
    try {
      const { error } = await supabase.rpc("approve_staff_access_request", {
        _user_id: request.user_id,
        _position: selectedPosition,
      });
      if (error) throw error;
      setNotice({ ok: true, text: `${request.email} foi aprovado(a) como ${positionLabel(selectedPosition)}.` });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "staff-access"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "staff-access-requests"] }),
      ]);
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : "Não foi possível aprovar o cadastro." });
    } finally { setBusyId(null); }
  }

  async function reject(request: AccessRequest) {
    if (!window.confirm(`Recusar o cadastro de ${request.email}?`)) return;
    setBusyId(request.user_id); setNotice(null);
    try {
      const { error } = await supabase.rpc("reject_staff_access_request", { _user_id: request.user_id });
      if (error) throw error;
      setNotice({ ok: true, text: "Solicitação recusada." });
      await queryClient.invalidateQueries({ queryKey: ["admin", "staff-access-requests"] });
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : "Não foi possível recusar o cadastro." });
    } finally { setBusyId(null); }
  }

  async function removeMember(member: StaffMember) {
    if (!window.confirm(`Remover o acesso de ${member.email} ao painel?`)) return;
    setBusyId(member.user_id); setNotice(null);
    try {
      const { error } = await supabase.rpc("revoke_staff_access", { _user_id: member.user_id });
      if (error) throw error;
      setNotice({ ok: true, text: "Acesso removido." });
      await queryClient.invalidateQueries({ queryKey: ["admin", "staff-access"] });
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : "Não foi possível remover o acesso." });
    } finally { setBusyId(null); }
  }

  if (!isPresident) return <div><h1 className="text-3xl font-semibold text-navy">Acessos e equipe</h1><p className="mt-3 text-muted-foreground">Área exclusiva da Presidência.</p></div>;

  const visible = (members.data ?? []).filter(m => m.email.toLowerCase().includes(search.toLowerCase()));
  const presidents = (members.data ?? []).filter(m => effectivePosition(m) === "presidente").length;
  const teamFull = (members.data?.length ?? 0) >= 10;

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-10">
      <header className="rounded-2xl bg-[#1D2643] px-6 py-7 text-white sm:px-8">
        <div className="flex items-center gap-4"><div className="grid size-12 place-items-center rounded-xl bg-white/10"><ShieldCheck className="size-6"/></div><div><p className="text-[11px] font-semibold uppercase tracking-[.2em] text-white/60">Gestão de acesso</p><h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Acessos e equipe</h1><p className="mt-2 text-sm text-white/70">Analise os cadastros e escolha o cargo de cada integrante.</p></div></div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">Integrantes com acesso</p><p className="mt-1 text-2xl font-semibold text-[#1D2643]">{members.data?.length ?? "—"} <span className="text-sm font-normal text-muted-foreground">/ 10</span></p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">Presidência</p><p className="mt-1 text-2xl font-semibold text-[#1D2643]">{presidents} <span className="text-sm font-normal text-muted-foreground">/ 2 previstas</span></p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">Cadastros aguardando</p><p className="mt-1 text-2xl font-semibold text-[#1D2643]">{requests.data?.length ?? "—"}</p></div>
      </div>

      {notice && <p role="status" className={`rounded-lg px-4 py-3 text-sm ${notice.ok ? "bg-[#EDF4F0] text-[#37634C]" : "bg-destructive/10 text-destructive"}`}>{notice.text}</p>}

      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-5 py-4"><div className="flex items-center gap-2"><Clock3 className="size-5 text-[#31487A]"/><h2 className="text-lg font-semibold text-[#1D2643]">Solicitações de cadastro</h2></div><p className="mt-1 text-sm text-muted-foreground">A pessoa cria a própria conta. O acesso só é liberado depois da aprovação.</p></div>
        <div className="divide-y">
          {requests.isLoading ? <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin"/>Carregando solicitações…</div>
          : requests.error ? <p className="p-6 text-sm text-destructive">Não foi possível carregar as solicitações. A atualização do banco precisa ser aplicada.</p>
          : requests.data?.map(request => <article key={request.user_id} className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-center">
            <div className="min-w-0"><p className="break-all text-sm font-semibold text-[#1D2643]">{request.email}</p><p className="mt-1 text-xs text-muted-foreground">Solicitado em {new Date(request.requested_at).toLocaleDateString("pt-BR")}</p></div>
            <div className="grid gap-1.5"><label htmlFor={`position-${request.user_id}`} className="text-xs font-medium text-muted-foreground">Cargo a conceder</label><select id={`position-${request.user_id}`} value={choices[request.user_id] ?? "diretor"} onChange={e=>setChoices(current=>({...current,[request.user_id]:e.target.value as Position}))} className="h-10 rounded-md border border-input bg-background px-3 text-sm" disabled={teamFull}><option value="diretor">Diretor</option><option value="secretario">Secretário</option><option value="presidente">Presidência</option></select></div>
            <div className="flex flex-wrap gap-2"><Button type="button" size="sm" disabled={busyId!==null || teamFull} onClick={()=>void approve(request)}><UserCheck className="mr-1.5 size-4"/>{busyId===request.user_id ? "Aguarde…" : "Aprovar"}</Button><Button type="button" size="sm" variant="outline" disabled={busyId!==null} onClick={()=>void reject(request)}><XCircle className="mr-1.5 size-4"/>Recusar</Button></div>
          </article>)}
          {!requests.isLoading && !requests.error && (requests.data?.length ?? 0)===0 && <div className="p-8 text-center"><Users className="mx-auto size-7 text-muted-foreground/50"/><p className="mt-2 text-sm font-medium">Nenhuma solicitação pendente</p><p className="mt-1 text-xs text-muted-foreground">Quando alguém criar um cadastro, ele aparecerá aqui.</p></div>}
        </div>
        {teamFull && (requests.data?.length ?? 0)>0 && <p className="border-t bg-[#F7F5F0] p-3 text-xs text-[#80652D]">A equipe atingiu o limite de dez integrantes. Remova um acesso antes de aprovar outro cadastro.</p>}
      </section>

      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-5 py-4"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold text-[#1D2643]">Equipe com acesso</h2><p className="mt-1 text-sm text-muted-foreground">Integrantes já aprovados e seus cargos atuais.</p></div><span className="rounded-full bg-[#F1F3F7] px-3 py-1 text-xs font-semibold text-[#31487A]">{members.data?.length ?? 0}/10</span></div><div className="relative mt-4"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input aria-label="Buscar integrante" placeholder="Buscar por e-mail…" value={search} onChange={e=>setSearch(e.target.value)} className="h-10 pl-9"/></div></div>
        <div className="divide-y">
          {members.isLoading ? <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin"/>Carregando equipe…</div>
          : members.error ? <p className="p-6 text-sm text-destructive">Não foi possível carregar a equipe. A atualização do banco precisa ser aplicada.</p>
          : visible.map(member=><article key={member.user_id} className="flex items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="break-all text-sm font-semibold text-[#1D2643]">{member.email}</p><span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${effectivePosition(member)==="presidente" ? "bg-[#F7F2E6] text-[#80652D]" : "bg-[#F1F3F7] text-[#31487A]"}`}>{effectivePosition(member)==="presidente" && <Crown className="size-3"/>}{positionLabel(effectivePosition(member))}</span></div>{effectivePosition(member)!=="presidente" && <Button type="button" variant="ghost" size="sm" disabled={busyId!==null} onClick={()=>void removeMember(member)} className="shrink-0 text-muted-foreground hover:text-destructive"><UserX className="mr-1.5 size-4"/>Remover</Button>}</article>)}
          {!members.isLoading && !members.error && visible.length===0 && <div className="p-8 text-center"><Users className="mx-auto size-7 text-muted-foreground/50"/><p className="mt-2 text-sm font-medium">Nenhuma conta encontrada</p></div>}
        </div>
      </section>
      <p className="flex items-start gap-2 text-xs text-muted-foreground"><LockKeyhole className="mt-0.5 size-3.5 shrink-0"/>Somente as contas da Presidência podem aprovar cadastros, escolher cargos e remover acessos.</p>
    </div>
  );
}
