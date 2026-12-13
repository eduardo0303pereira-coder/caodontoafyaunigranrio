import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, UserPlus, UserX, Crown, Loader2, Users, Search, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/portal";
import { useStaff } from "@/lib/use-admin";

export const Route = createFileRoute("/admin/diretoria")({ component: Page });

type Position = "presidente" | "secretario" | "diretor";
type StaffMember = {
  role_id: string; user_id: string; email: string; role: string;
  permissions: string[]; created_at: string; staff_position: Position;
};
const POSITIONS: { value: Position; label: string; description: string }[] = [
  { value: "presidente", label: "Presidência", description: "Controle total do portal e da equipe." },
  { value: "secretario", label: "Secretário", description: "Acompanha e administra todas as demandas e solicitações." },
  { value: "diretor", label: "Diretor", description: "Publica eventos e editais e atua na comunicação com os alunos." },
];
const PORTAL_OWNER_ID = "ac703542-1cf2-431b-9c97-8f2bbabf4d2f";
const effectivePosition = (member: StaffMember): Position =>
  member.user_id === PORTAL_OWNER_ID ? "presidente" : member.staff_position;
const positionLabel = (position: Position) => POSITIONS.find(p => p.value === position)?.label ?? "Diretor";

function Page() {
  const staff = useStaff();
  const isPresident = staff.position === "presidente";
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [position, setPosition] = useState<Position>("diretor");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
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
  async function addMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setNotice(null);
    try {
      const { data, error } = await supabase.functions.invoke("invite-staff", { body: { email: email.trim(), position } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setEmail("");
      setNotice({ ok: true, text: "Convite enviado! A pessoa receberá um link privado para criar sua própria senha." });
      await queryClient.invalidateQueries({ queryKey: ["admin", "staff-access"] });
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : "Não foi possível enviar o convite." });
    } finally { setBusy(false); }
  }
  async function removeMember(member: StaffMember) {
    if (!window.confirm(`Remover o acesso de ${member.email} ao painel?`)) return;
    setBusy(true); setNotice(null);
    try {
      const { error } = await supabase.rpc("revoke_staff_access", { _user_id: member.user_id });
      if (error) throw error;
      setNotice({ ok: true, text: "Acesso removido." });
      await queryClient.invalidateQueries({ queryKey: ["admin", "staff-access"] });
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : "Não foi possível remover o acesso." });
    } finally { setBusy(false); }
  }
  if (!isPresident) return <div><h1 className="text-3xl font-semibold text-navy">Acessos e equipe</h1><p className="mt-3 text-muted-foreground">Área exclusiva da Presidência.</p></div>;
  const visible = (members.data ?? []).filter(m => m.email.toLowerCase().includes(search.toLowerCase()));
  const presidents = (members.data ?? []).filter(m => effectivePosition(m) === "presidente").length;
  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-10">
      <header className="rounded-2xl bg-[#1D2643] px-6 py-7 text-white sm:px-8">
        <div className="flex items-center gap-4"><div className="grid size-12 place-items-center rounded-xl bg-white/10"><ShieldCheck className="size-6"/></div><div><p className="text-[11px] font-semibold uppercase tracking-[.2em] text-white/60">Gestão de acesso</p><h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Acessos e equipe</h1><p className="mt-2 text-sm text-white/70">Cadastre os dez integrantes da diretoria escolhendo um dos três cargos oficiais.</p></div></div>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">Integrantes cadastrados</p><p className="mt-1 text-2xl font-semibold text-[#1D2643]">{members.data?.length ?? "—"} <span className="text-sm font-normal text-muted-foreground">/ 10</span></p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">Presidência</p><p className="mt-1 text-2xl font-semibold text-[#1D2643]">{presidents} <span className="text-sm font-normal text-muted-foreground">/ 2 previstas</span></p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">Cargos disponíveis</p><p className="mt-1 text-2xl font-semibold text-[#1D2643]">3</p></div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-xl border bg-card">
          <div className="border-b px-5 py-4"><div className="flex items-center gap-2"><UserPlus className="size-5 text-[#31487A]"/><h2 className="text-lg font-semibold text-[#1D2643]">Adicionar integrante</h2></div><p className="mt-1 text-sm text-muted-foreground">Informe o e-mail e escolha o cargo. O convite permitirá criar uma senha particular.</p></div>
          <form onSubmit={addMember} className="space-y-5 p-5">
            <div className="grid gap-2"><Label htmlFor="staff-email">E-mail</Label><Input id="staff-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nome@exemplo.com" className="h-11"/></div>
            <div className="grid gap-2"><Label htmlFor="staff-position">Cargo</Label><select id="staff-position" value={position} onChange={e=>setPosition(e.target.value as Position)} className="h-11 rounded-md border border-input bg-background px-3 text-sm">{POSITIONS.map(p=><option key={p.value} value={p.value}>{p.label}</option>)}</select><p className="text-xs text-muted-foreground">{POSITIONS.find(p=>p.value===position)?.description}</p></div>
            <div className="rounded-lg bg-[#F7F5F0] p-3 text-xs leading-relaxed text-[#5B5B60]">O limite total é de dez integrantes, incluindo os dois presidentes. Somente a Presidência pode cadastrar ou remover pessoas.</div>
            <Button type="submit" disabled={busy || !email.trim() || (members.data?.length ?? 0)>=10} className="h-11 w-full sm:w-auto"><UserPlus className="mr-2 size-4"/>{busy ? "Enviando convite…" : "Enviar convite"}</Button>
            {notice && <p role="status" className={`rounded-lg px-3 py-2 text-sm ${notice.ok ? "bg-[#EDF4F0] text-[#37634C]" : "bg-destructive/10 text-destructive"}`}>{notice.text}</p>}
          </form>
        </section>
        <section className="overflow-hidden rounded-xl border bg-card">
          <div className="border-b px-5 py-4"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold text-[#1D2643]">Equipe cadastrada</h2><p className="mt-1 text-sm text-muted-foreground">Os cargos e acessos atuais.</p></div><span className="rounded-full bg-[#F1F3F7] px-3 py-1 text-xs font-semibold text-[#31487A]">{members.data?.length ?? 0}/10</span></div><div className="relative mt-4"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input aria-label="Buscar integrante" placeholder="Buscar por e-mail…" value={search} onChange={e=>setSearch(e.target.value)} className="h-10 pl-9"/></div></div>
          <div className="divide-y">
            {members.isLoading ? <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin"/>Carregando equipe…</div>
            : members.error ? <p className="p-6 text-sm text-destructive">Não foi possível carregar a equipe. A migração de cargos precisa ser aplicada no banco.</p>
            : visible.map(member=><article key={member.user_id} className="flex items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="break-all text-sm font-semibold text-[#1D2643]">{member.email}</p><span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${effectivePosition(member)==="presidente" ? "bg-[#F7F2E6] text-[#80652D]" : "bg-[#F1F3F7] text-[#31487A]"}`}>{effectivePosition(member)==="presidente" && <Crown className="size-3"/>}{positionLabel(effectivePosition(member))}</span></div>{effectivePosition(member)!=="presidente" && <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={()=>void removeMember(member)} className="shrink-0 text-muted-foreground hover:text-destructive"><UserX className="mr-1.5 size-4"/>Remover</Button>}</article>)}
            {!members.isLoading && !members.error && visible.length===0 && <div className="p-8 text-center"><Users className="mx-auto size-7 text-muted-foreground/50"/><p className="mt-2 text-sm font-medium">Nenhuma conta encontrada</p></div>}
          </div>
        </section>
      </div>
      <p className="flex items-start gap-2 text-xs text-muted-foreground"><LockKeyhole className="mt-0.5 size-3.5 shrink-0"/>A área de gestão da equipe permanece exclusiva dos dois presidentes.</p>
    </div>
  );
}
