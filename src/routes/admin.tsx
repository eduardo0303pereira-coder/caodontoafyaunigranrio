import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { LayoutDashboard, CalendarClock, Package, Repeat, Sparkles, Mic, Users, ClipboardList, FileText, UserCog, Settings, LogOut, Menu, ExternalLink } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Brasao } from "@/components/site/Brasao";
import { LoginForm } from "@/components/admin/LoginForm";
import { useStaff } from "@/lib/use-admin";
import { supabase } from "@/lib/portal";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Painel da diretoria · CA Odontologia" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

const CEO_ID = "ac703542-1cf2-431b-9c97-8f2bbabf4d2f";

const MENU = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, module: "dashboard" },
  { to: "/admin/agendamentos", label: "Reservas de espaços", icon: CalendarClock, module: "agendamentos" },
  { to: "/admin/materiais", label: "Banco de materiais", icon: Package, module: "materiais" },
  { to: "/admin/emprestimos", label: "Empréstimos e devoluções", icon: Repeat, module: "emprestimos" },
  { to: "/admin/odonto-day", label: "Odonto Day", icon: Sparkles, module: "odonto_day" },
  { to: "/admin/eventos", label: "Palestras e eventos", icon: Mic, module: "eventos" },
  { to: "/admin/ligas", label: "Ligas acadêmicas", icon: Users, module: "ligas" },
  { to: "/admin/inscricoes", label: "Inscrições", icon: ClipboardList, module: "inscricoes" },
  { to: "/admin/editais", label: "Editais e comunicados", icon: FileText, module: "editais" },
  { to: "/admin/diretoria", label: "Diretoria e usuários", icon: UserCog, module: "diretoria" },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings, module: "configuracoes" },
] as const;

function AdminLayout() {
  const staff = useStaff();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (staff.loading) return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Carregando…</div>;
  if (!staff.session) return <LoginForm />;

  const isCEO = staff.session.user.id === CEO_ID;
  const hasAdminAccess = isCEO || (staff.roles.includes("editor") && staff.permissions.length > 0);
  if (!hasAdminAccess)
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="max-w-md text-center">
          <h1 className="text-3xl font-semibold text-navy">Acesso pendente</h1>
          <p className="mt-2 text-muted-foreground">Sua conta ({staff.session.user.email}) ainda não possui áreas liberadas pelo CEO.</p>
          <Button className="mt-6" variant="outline" onClick={() => supabase.auth.signOut()}>Sair</Button>
        </div>
      </div>
    );

  const current = MENU.find((item) => item.to === pathname);
  const canOpenCurrent = pathname === "/admin"
    ? staff.permissions.includes("dashboard")
    : Boolean(current && staff.permissions.includes(current.module));

  const nav = (
    <nav className="flex flex-col gap-0.5 p-3">
      {MENU.filter((m) => staff.permissions.includes(m.module)).map((m) => (
        <Link key={m.to} to={m.to} onClick={() => setOpen(false)} activeOptions={{ exact: m.to === "/admin" }}
          className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground">
          <m.icon className="size-4 shrink-0" /> {m.label}
        </Link>
      ))}
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-3 border-b border-sidebar-border p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sidebar-primary p-0.5"><Brasao className="size-full" /></span>
      <div className="min-w-0 leading-tight"><p className="font-serif text-base font-semibold text-sidebar-primary">CA Odontologia</p><p className="text-xs text-sidebar-foreground/60">Painel da diretoria</p></div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-screen overflow-y-auto bg-sidebar lg:block">{brand}{nav}</aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-card px-4">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger aria-label="Abrir menu" className="inline-flex size-9 items-center justify-center rounded-md hover:bg-muted lg:hidden"><Menu className="size-5" /></SheetTrigger>
            <SheetContent side="left" className="w-64 bg-sidebar p-0"><SheetTitle className="sr-only">Menu</SheetTitle>{brand}{nav}</SheetContent>
          </Sheet>
          <span className="min-w-0 truncate text-sm text-muted-foreground">{staff.session.user.email} · {isCEO ? "CEO" : "Integrante autorizado"}</span>
          <div className="ml-auto flex items-center gap-1">
            <Link to="/" className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-primary hover:bg-muted"><ExternalLink className="size-4" /> <span className="hidden sm:inline">Ver portal</span></Link>
            <Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()}><LogOut className="size-4" /> Sair</Button>
          </div>
        </header>
        <main className="p-4 md:p-8">
          {canOpenCurrent || isCEO ? <Outlet /> : (
            <div className="mx-auto mt-12 max-w-lg rounded-xl border border-border bg-card p-6 text-center">
              <h1 className="text-xl font-semibold text-navy">Acesso não autorizado</h1>
              <p className="mt-2 text-sm text-muted-foreground">O CEO ainda não liberou este módulo para sua conta.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
