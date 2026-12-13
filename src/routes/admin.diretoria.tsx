import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, UserPlus, UserX, Crown, Loader2, Check, Users, KeyRound, Search, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/portal";
import { useStaff } from "@/lib/use-admin";

export const Route = createFileRoute("/admin/diretoria")({ component: Page });

const CEO_EMAIL = "eduardo0303pereira@gmail.com";
const MODULES = [
  { key: "dashboard", label: "Dashboard" },
  { key: "agendamentos", label: "Reservas de espaços" },
  { key: "materiais", label: "Banco de materiais" },
  { key: "emprestimos", label: "Empréstimos e devoluções" },
  { key: "odonto_day", label: "Odonto Day" },
  { key: "eventos", label: "Palestras e eventos" },
  { key: "ligas", label: "Ligas acadêmicas" },
  { key: "inscricoes", label: "Inscrições" },
  { key: "editais", label: "Editais e comunicados" },
  { key: "diretoria", label: "Diretoria e usuários" },
  { key: "configuracoes", label: "Configurações" },
] as const;

type StaffMember = {
  role_id: string;
  user_id: string;
  email: string;
  role: "admin" | "editor";
  permissions: string[];
  created_at: string;
};

function Page() {
  const staff = useStaff();
  const isCEO = staff.session?.user.email?.toLowerCase() === CEO_EMAIL;
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [search, setSearch] = useState("");
  const [permissions, setPermissions] = useState<string[]>(["dashboard"]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const members = useQuery({
    queryKey: ["admin", "staff-access"],
    enabled: Boolean(isCEO),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_staff_access");
      if (error) throw error;
      return (data ?? []) as StaffMember[];
    },
  });

  function togglePermission(key: string) {
    setPermissions(current => current.includes(key)
      ? current.filter(item => item !== key)
      : [...current, key]);
  }

  async function addMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const { data, error } = await supabase.functions.invoke("invite-staff", {
        body: { email: email.trim(), permissions },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setEmail("");
      setPermissions(["dashboard"]);
      setNotice({ ok: true, text: "Convite enviado! A pessoa receberá um link para criar a própria senha, que não ficará visível para ninguém." });
      await queryClient.invalidateQueries({ queryKey: ["admin", "staff-access"] });
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : "Não foi possível conceder o acesso." });
    } finally {
      setBusy(false);
    }
  }

  async function removeMember(member: StaffMember) {
    if (!window.confirm(`Remover todo o acesso de ${member.email} ao painel?`)) return;
    setBusy(true);
    setNotice(null);
    try {
      const { error } = await supabase.rpc("revoke_staff_access", { _user_id: member.user_id });
      if (error) throw error;
      setNotice({ ok: true, text: "Acesso removido." });
      await queryClient.invalidateQueries({ queryKey: ["admin", "staff-access"] });
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : "Não foi possível remover o acesso." });
    } finally {
      setBusy(false);
    }
  }

  if (!isCEO) {
    return <div><h1 className="text-3xl font-semibold text-navy">Diretoria e usuários</h1><p className="mt-3 text-muted-foreground">Somente a conta CEO pode conceder, alterar ou remover permissões de acesso.</p></div>;
  }

  const visibleMembers = (members.data ?? []).filter(member => member.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-10">
      <header className="relative overflow-hidden rounded-2xl bg-[#1D2643] px-6 py-7 text-white sm:px-8 sm:py-9">
        <div className="absolute -right-12 -top-16 size-64 rounded-full border border-white/10" />
        <div className="absolute -right-2 -top-5 size-40 rounded-full border border-white/10" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4"><div className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/10"><ShieldCheck className="size-6" /></div><div><p className="text-[11px] font-semibold uppercase tracking-[.2em] text-white/60">Gestão de acesso</p><h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Diretoria e usuários</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">Organize a equipe e defina quais áreas do portal cada integrante pode administrar.</p></div></div>
          <div className="flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90 sm:self-center"><Crown className="size-4 text-[#E4D2A6]" /> CEO · Acesso total</div>
        </div>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><div className="grid size-10 place-items-center rounded-lg bg-[#EEF1F7] text-[#31487A]"><Users className="size-5" /></div><div><p className="text-xs text-muted-foreground">Contas autorizadas</p><p className="text-2xl font-semibold text-[#1D2643]">{members.data?.length ?? "—"}</p></div></div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><div className="grid size-10 place-items-center rounded-lg bg-[#F5F1E8] text-[#80652D]"><KeyRound className="size-5" /></div><div><p className="text-xs text-muted-foreground">Áreas disponíveis</p><p className="text-2xl font-semibold text-[#1D2643]">{MODULES.length}</p></div></div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><div className="grid size-10 place-items-center rounded-lg bg-[#EDF4F0] text-[#37634C]"><LockKeyhole className="size-5" /></div><div><p className="text-xs text-muted-foreground">Controle principal</p><p className="text-sm font-semibold text-[#1D2643]">Conta CEO</p></div></div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4 sm:px-6"><div className="flex items-center gap-2"><UserPlus className="size-5 text-[#31487A]" /><h2 className="text-lg font-semibold text-[#1D2643]">Adicionar integrante</h2></div><p className="mt-1 text-sm text-muted-foreground">Informe o e-mail da pessoa. Ela receberá um convite para criar a própria conta e senha.</p></div>
          <form onSubmit={addMember} className="space-y-5 p-5 sm:p-6">
            <div className="grid gap-2"><Label htmlFor="staff-email">E-mail da conta</Label><Input id="staff-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@exemplo.com" className="h-11" /></div>
            <fieldset><div className="mb-3 flex items-center justify-between gap-2"><legend className="text-sm font-semibold text-[#1D2643]">Permissões por área</legend><span className="text-xs text-muted-foreground">{permissions.length} selecionada(s)</span></div>
              <div className="grid gap-2 sm:grid-cols-2">{MODULES.map(module => <label key={module.key} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors ${permissions.includes(module.key) ? "border-[#9AA8C3] bg-[#F2F4F8] text-[#1D2643]" : "border-border bg-background text-muted-foreground hover:bg-muted/50"}`}><input type="checkbox" checked={permissions.includes(module.key)} onChange={() => togglePermission(module.key)} className="size-4 shrink-0 accent-[#31487A]" /><span className="leading-snug">{module.label}</span></label>)}</div>
            </fieldset>
            <div className="rounded-lg bg-[#F7F5F0] p-3 text-xs leading-relaxed text-[#5B5B60]">A pessoa receberá um link de ativação de uso único para definir sua senha privada. O CEO não terá acesso a essa senha.</div>
            <Button type="submit" disabled={busy || !email.trim() || permissions.length === 0} className="h-11 w-full sm:w-auto"><UserPlus className="mr-2 size-4" />{busy ? "Salvando acesso…" : "Conceder acesso"}</Button>
            {notice && <p role="status" className={`rounded-lg px-3 py-2 text-sm ${notice.ok ? "bg-[#EDF4F0] text-[#37634C]" : "bg-destructive/10 text-destructive"}`}>{notice.text}</p>}
          </form>
        </section>
        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4 sm:px-6"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#1D2643]">Equipe autorizada</h2><p className="mt-1 text-sm text-muted-foreground">Contas com acesso ao painel.</p></div><span className="rounded-full bg-[#F1F3F7] px-3 py-1 text-xs font-semibold text-[#31487A]">{members.data?.length ?? 0}</span></div><div className="relative mt-4"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Buscar integrante por e-mail" placeholder="Buscar por e-mail…" value={search} onChange={e => setSearch(e.target.value)} className="h-10 pl-9" /></div></div>
          <div className="divide-y divide-border">
            {members.isLoading ? <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Carregando equipe…</div>
              : members.error ? <div className="p-6 text-sm text-destructive">Não foi possível carregar os acessos. Execute a migração de permissões no banco e tente novamente.</div>
              : visibleMembers.map(member => { const owner = member.email.toLowerCase() === CEO_EMAIL; return <article key={member.role_id} className="space-y-3 p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-all text-sm font-semibold text-[#1D2643]">{member.email}</p><p className="mt-1 text-xs text-muted-foreground">{owner ? "Administrador principal" : "Integrante da diretoria"}</p></div>{owner ? <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F7F2E6] px-2.5 py-1 text-[11px] font-semibold text-[#80652D]"><Crown className="size-3.5" />CEO</span> : <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void removeMember(member)} className="shrink-0 text-muted-foreground hover:text-destructive"><UserX className="mr-1.5 size-4" />Remover</Button>}</div>{!owner && <div className="flex flex-wrap gap-1.5">{(member.permissions ?? []).length ? member.permissions.map(key => <span key={key} className="rounded-md bg-[#F1F3F7] px-2 py-1 text-[11px] text-[#31487A]">{MODULES.find(m => m.key === key)?.label ?? key}</span>) : <span className="text-xs text-muted-foreground">Nenhuma área liberada</span>}</div>}</article>; })}
            {!members.isLoading && !members.error && visibleMembers.length === 0 && <div className="p-8 text-center"><Users className="mx-auto size-7 text-muted-foreground/50" /><p className="mt-2 text-sm font-medium text-[#1D2643]">Nenhuma conta encontrada</p><p className="mt-1 text-xs text-muted-foreground">Tente outro e-mail ou adicione um integrante.</p></div>}
          </div>
        </section>
      </div>
      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><LockKeyhole className="mt-0.5 size-3.5 shrink-0" />A conta CEO mantém acesso total. A aplicação efetiva das permissões por página e operação depende da conclusão das regras de autorização no sistema.</p>
    </div>
  );
}
