import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, UserPlus, UserX, Crown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/portal";
import { useStaff } from "@/lib/use-admin";

export const Route = createFileRoute("/admin/diretoria")({ component: Page });

const CEO_EMAIL = "eduardo0303pereira@gmail.com";

type StaffMember = {
  role_id: string;
  user_id: string;
  email: string;
  role: "admin" | "editor";
  created_at: string;
};

function Page() {
  const staff = useStaff();
  const isCEO = staff.session?.user.email?.toLowerCase() === CEO_EMAIL;
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "admin">("editor");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const members = useQuery({
    queryKey: ["admin", "staff"],
    enabled: Boolean(staff.session && staff.roles.includes("admin")),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_staff");
      if (error) throw error;
      return (data ?? []) as StaffMember[];
    },
  });

  async function addMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setNotice(null);
    try {
      const { error } = await supabase.rpc("grant_role_by_email", {
        _email: email.trim(),
        _role: role,
      });
      if (error) throw error;
      setEmail("");
      setNotice({ ok: true, text: "Acesso concedido. A pessoa já pode entrar com a conta cadastrada." });
      await queryClient.invalidateQueries({ queryKey: ["admin", "staff"] });
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : "Não foi possível conceder o acesso." });
    } finally { setBusy(false); }
  }

  async function removeMember(member: StaffMember) {
    if (!window.confirm(`Remover o acesso de ${member.email}?`)) return;
    setBusy(true); setNotice(null);
    try {
      const { error } = await supabase.from("user_roles").delete().eq("id", member.role_id);
      if (error) throw error;
      setNotice({ ok: true, text: "Acesso removido." });
      await queryClient.invalidateQueries({ queryKey: ["admin", "staff"] });
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : "Não foi possível remover o acesso." });
    } finally { setBusy(false); }
  }

  if (!staff.roles.includes("admin") && !isCEO) {
    return <div><h1 className="text-3xl font-semibold text-navy">Diretoria e usuários</h1><p className="mt-3 text-muted-foreground">Você não tem permissão para gerenciar os acessos.</p></div>;
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-start gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-full bg-[#F1EEE8] text-[#31487A]"><ShieldCheck className="size-5" /></div>
        <div><h1 className="text-3xl font-semibold text-navy">Diretoria e usuários</h1><p className="mt-2 text-muted-foreground">Gerencie quem pode acessar o painel administrativo do Centro Acadêmico.</p></div>
      </div>

      {isCEO && <div className="mt-6 flex items-center gap-3 border border-[#C9B98D] bg-[#FBF8F0] p-4 text-[#4A402B]">
        <Crown className="size-5 shrink-0" />
        <div><p className="font-semibold">Conta CEO · Administrador principal</p><p className="mt-0.5 text-sm">Acesso total, inclusive para conceder e retirar permissões de outros integrantes.</p></div>
      </div>}

      <section className="mt-8 border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-2"><UserPlus className="size-5 text-primary" /><h2 className="text-xl font-semibold text-navy">Conceder acesso</h2></div>
        <p className="mt-1 text-sm text-muted-foreground">Informe o e-mail já cadastrado no portal. Por segurança, não cadastre nem compartilhe senhas por aqui.</p>
        <form onSubmit={addMember} className="mt-5 grid gap-4 sm:grid-cols-[1fr_190px_auto] sm:items-end">
          <div className="grid gap-2"><Label htmlFor="staff-email">E-mail da conta</Label><Input id="staff-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@exemplo.com" /></div>
          <div className="grid gap-2"><Label htmlFor="staff-role">Nível de acesso</Label><select id="staff-role" value={role} onChange={e => setRole(e.target.value as "editor" | "admin")} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="editor">Integrante</option>{isCEO && <option value="admin">Administrador</option>}</select></div>
          <Button type="submit" disabled={busy || !email.trim()}><UserPlus className="mr-2 size-4" />Conceder</Button>
        </form>
        {notice && <p className={`mt-4 text-sm ${notice.ok ? "text-green-700" : "text-destructive"}`}>{notice.text}</p>}
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-3"><div><h2 className="text-xl font-semibold text-navy">Contas com acesso</h2><p className="mt-1 text-sm text-muted-foreground">Somente contas autorizadas aparecem nesta lista.</p></div><span className="text-sm text-muted-foreground">{members.data?.length ?? 0} acesso(s)</span></div>
        {members.isLoading ? <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Carregando acessos…</div>
          : members.error ? <p className="py-6 text-sm text-destructive">Não foi possível carregar os acessos. Confira se a migração de permissões já foi executada no banco.</p>
          : <div className="mt-4 divide-y divide-border border border-border bg-card">
            {(members.data ?? []).map(member => {
              const owner = member.email.toLowerCase() === CEO_EMAIL;
              return <div key={member.role_id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0"><p className="break-all font-medium text-navy">{member.email}</p><p className="mt-1 text-xs text-muted-foreground">{owner ? "CEO · Administrador principal" : member.role === "admin" ? "Administrador" : "Integrante"}</p></div>
                <div className="flex items-center gap-3">{owner ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#80652D]"><Crown className="size-4" />CEO</span> : <span className="text-xs text-muted-foreground">{member.role === "admin" ? "Administrador" : "Integrante"}</span>}
                  {!owner && <Button type="button" variant="outline" size="sm" disabled={busy || (!isCEO && member.role === "admin")} onClick={() => void removeMember(member)}><UserX className="mr-1.5 size-4" />Remover</Button>}
                </div>
              </div>;
            })}
            {(members.data ?? []).length === 0 && <p className="p-5 text-sm text-muted-foreground">Ainda não há integrantes autorizados.</p>}
          </div>}
      </section>
    </div>
  );
}
