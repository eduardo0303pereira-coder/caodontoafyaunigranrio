import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, UserPlus, UserX, Crown, Loader2, Check } from "lucide-react";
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
      const { error } = await supabase.rpc("grant_staff_access", {
        _email: email.trim(),
        _permissions: permissions,
      });
      if (error) throw error;
      setEmail("");
      setPermissions(["dashboard"]);
      setNotice({ ok: true, text: "Acesso configurado. A pessoa poderá entrar com a conta que já possui." });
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

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-start gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-full bg-[#F1EEE8] text-[#31487A]"><ShieldCheck className="size-5" /></div>
        <div><h1 className="text-3xl font-semibold text-navy">Diretoria e usuários</h1><p className="mt-2 text-muted-foreground">Defina exatamente quais áreas cada integrante poderá acessar.</p></div>
      </div>

      <div className="mt-6 flex items-center gap-3 border border-[#C9B98D] bg-[#FBF8F0] p-4 text-[#4A402B]">
        <Crown className="size-5 shrink-0" />
        <div><p className="font-semibold">Conta CEO · Administrador principal</p><p className="mt-0.5 text-sm">Acesso total. Somente esta conta pode conceder, alterar e retirar permissões.</p></div>
      </div>

      <section className="mt-8 border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-2"><UserPlus className="size-5 text-primary" /><h2 className="text-xl font-semibold text-navy">Conceder acesso</h2></div>
        <p className="mt-1 text-sm text-muted-foreground">Informe o e-mail já cadastrado no portal. A pessoa usará sua própria conta e senha; não compartilhe senhas por aqui.</p>
        <form onSubmit={addMember} className="mt-5 space-y-5">
          <div className="grid gap-2"><Label htmlFor="staff-email">E-mail da conta</Label><Input id="staff-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@exemplo.com" /></div>
          <fieldset>
            <legend className="mb-3 text-sm font-medium text-navy">Áreas liberadas</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {MODULES.map(module => <label key={module.key} className="flex cursor-pointer items-center gap-3 border border-border bg-background px-3 py-3 text-sm hover:bg-muted/50">
                <input type="checkbox" checked={permissions.includes(module.key)} onChange={() => togglePermission(module.key)} className="size-4 accent-[#31487A]" />
                <span>{module.label}</span>
              </label>)}
            </div>
          </fieldset>
          <Button type="submit" disabled={busy || !email.trim() || permissions.length === 0}><UserPlus className="mr-2 size-4" />Conceder acesso</Button>
        </form>
        {notice && <p role="status" className={`mt-4 text-sm ${notice.ok ? "text-green-700" : "text-destructive"}`}>{notice.text}</p>}
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-3"><div><h2 className="text-xl font-semibold text-navy">Contas com acesso</h2><p className="mt-1 text-sm text-muted-foreground">Cada conta aparece com as áreas que você liberou.</p></div><span className="text-sm text-muted-foreground">{members.data?.length ?? 0} conta(s)</span></div>
        {members.isLoading ? <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Carregando acessos…</div>
          : members.error ? <p className="py-6 text-sm text-destructive">Não foi possível carregar os acessos. A nova migração do banco precisa ser executada antes de usar esta tela.</p>
          : <div className="mt-4 divide-y divide-border border border-border bg-card">
            {(members.data ?? []).map(member => {
              const owner = member.email.toLowerCase() === CEO_EMAIL;
              return <div key={member.role_id} className="flex flex-col gap-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0"><p className="break-all font-medium text-navy">{member.email}</p><p className="mt-1 text-xs text-muted-foreground">{owner ? "CEO · Acesso total" : "Integrante da diretoria"}</p></div>
                  {owner ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#80652D]"><Crown className="size-4" />CEO</span> : <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void removeMember(member)}><UserX className="mr-1.5 size-4" />Remover acesso</Button>}
                </div>
                {!owner && <div className="flex flex-wrap gap-2">{(member.permissions ?? []).length ? member.permissions.map(key => <span key={key} className="inline-flex items-center gap-1 rounded-full bg-[#F1F3F7] px-2.5 py-1 text-xs text-[#31487A]"><Check className="size-3" />{MODULES.find(m => m.key === key)?.label ?? key}</span>) : <span className="text-xs text-muted-foreground">Nenhuma área liberada</span>}</div>}
              </div>;
            })}
            {(members.data ?? []).length === 0 && <p className="p-5 text-sm text-muted-foreground">Ainda não há integrantes autorizados.</p>}
          </div>}
      </section>
    </div>
  );
}
