import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { LayoutDashboard, CalendarClock, Package, Repeat, Sparkles, Mic, Users, ClipboardList, FileText, UserCog, Settings, LogOut, Menu, ExternalLink, ShieldCheck, ChevronRight } from "lucide-react";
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

const MENU = [
  { to: "/admin", label: "Visão geral", icon: LayoutDashboard, module: "dashboard", group: "Início" },
  { to: "/admin/agendamentos", label: "Reservas", icon: CalendarClock, module: "agendamentos", group: "Operação" },
  { to: "/admin/materiais", label: "Materiais", icon: Package, module: "materiais", group: "Operação" },
  { to: "/admin/emprestimos", label: "Empréstimos", icon: Repeat, module: "emprestimos", group: "Operação" },
  { to: "/admin/odonto-day", label: "Odonto Day", icon: Sparkles, module: "odonto_day", group: "Eventos" },
  { to: "/admin/eventos", label: "Eventos", icon: Mic, module: "eventos", group: "Eventos" },
  { to: "/admin/ligas", label: "Ligas acadêmicas", icon: Users, module: "ligas", group: "Acadêmico" },
  { to: "/admin/inscricoes", label: "Inscrições", icon: ClipboardList, module: "inscricoes", group: "Acadêmico" },
  { to: "/admin/editais", label: "Editais", icon: FileText, module: "editais", group: "Acadêmico" },
  { to: "/admin/diretoria", label: "Equipe e acessos", icon: UserCog, module: "diretoria", group: "Sistema" },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings, module: "configuracoes", group: "Sistema" },
];
const GROUPS = ["Início", "Operação", "Eventos", "Acadêmico", "Sistema"];

function AdminLayout() {
  const staff = useStaff();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (staff.loading) return <div className="grid min-h-screen place-items-center bg-[#F7F7F5] text-sm text-[#69738A]">Carregando painel…</div>;
  if (!staff.session) return <LoginForm />;

  const isCEO = staff.position === "presidente";
  const hasAdminAccess = isCEO || (staff.roles.includes("editor") && staff.permissions.length > 0);
  if (!hasAdminAccess) return (
    <div className="grid min-h-screen place-items-center bg-[#F7F7F5] px-4">
      <div className="max-w-md rounded-2xl border border-[#E8E8E3] bg-white p-8 text-center shadow-sm">
        <ShieldCheck className="mx-auto size-10 text-[#43557E]" />
        <h1 className="mt-4 text-2xl font-semibold text-[#1D2643]">Acesso pendente</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#778198]">Sua conta ainda não possui áreas liberadas pela Presidência.</p>
        <Button className="mt-6" variant="outline" onClick={() => supabase.auth.signOut()}>Sair da conta</Button>
      </div>
    </div>
  );

  const current = MENU.find((item) => item.to === pathname);
  const isAccessManagementRoute = pathname === "/admin/diretoria";
  const canOpenCurrent = isAccessManagementRoute
    ? isCEO
    : pathname === "/admin"
      ? staff.permissions.includes("dashboard")
      : Boolean(current && staff.permissions.includes(current.module));
  const visibleMenu = isCEO ? MENU : MENU.filter((m) => m.to !== "/admin/diretoria" && staff.permissions.includes(m.module));

  const nav = (
    <nav className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-4">
      {GROUPS.map(group => {
        const items = visibleMenu.filter(item => item.group === group);
        if (!items.length) return null;
        return <section key={group}>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-white/35">{group}</p>
          <div className="space-y-0.5">{items.map(item => {
            const active = pathname === item.to;
            return <Link key={item.to} to={item.to} onClick={() => setOpen(false)} activeOptions={{ exact: item.to === "/admin" }}
              className={`group flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${active ? "bg-[#F7F4EC] text-[#1D2643] shadow-sm" : "text-white/70 hover:bg-white/8 hover:text-white"}`}>
              <item.icon className={`size-4 shrink-0 ${active ? "text-[#43557E]" : "text-white/45 group-hover:text-white"}`} />
              <span className="min-w-0 flex-1">{item.label}</span>
              {active && <ChevronRight className="size-3.5 text-[#43557E]" />}
            </Link>;
          })}</div>
        </section>;
      })}
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white p-1.5"><Brasao className="size-full" /></span>
      <div className="min-w-0 leading-tight"><p className="font-serif text-[15px] font-semibold tracking-wide text-white">CA Odontologia</p><p className="mt-1 text-[10px] font-medium uppercase tracking-[.15em] text-white/45">ELO · Afya Unigranrio</p></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F7F5] lg:grid lg:grid-cols-[236px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-[#18213B] lg:flex">
        {brand}
        {nav}
        <div className="border-t border-white/10 px-5 py-3 text-[10px] text-white/35">PAINEL ADMINISTRATIVO · ELO</div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-[62px] items-center gap-3 border-b border-[#E9E9E4] bg-white/95 px-4 backdrop-blur-md sm:px-7">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger aria-label="Abrir menu" className="inline-flex size-9 items-center justify-center rounded-lg border border-[#E8E8E3] text-[#263452] hover:bg-[#F5F5F1] lg:hidden"><Menu className="size-5" /></SheetTrigger>
            <SheetContent side="left" className="flex h-[100dvh] max-h-[100dvh] w-[280px] flex-col overflow-hidden border-0 bg-[#18213B] p-0 pb-[env(safe-area-inset-bottom)]"><SheetTitle className="sr-only">Menu do painel</SheetTitle><div className="shrink-0">{brand}</div>{nav}</SheetContent>
          </Sheet>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold uppercase tracking-[.14em] text-[#9299A7]">Centro Acadêmico · ELO</p>
            <p className="truncate text-[13px] font-semibold text-[#1D2643]">{current?.label ?? "Painel da diretoria"}</p>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <Link to="/" className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-medium text-[#53617D] transition-colors hover:bg-[#F3F4F1]"><ExternalLink className="size-4" /><span className="hidden sm:inline">Ver portal</span></Link>
            <span className="hidden h-6 w-px bg-[#E8E8E3] sm:block" />
            <span className="hidden max-w-[180px] truncate text-xs text-[#68738A] md:block">{staff.session.user.email}</span>
            <Button variant="ghost" size="sm" className="h-9 rounded-lg px-2.5 text-xs text-[#53617D] hover:bg-[#F3F4F1]" onClick={() => supabase.auth.signOut()}><LogOut className="mr-1.5 size-4" />Sair</Button>
          </div>
        </header>
        <main className="min-w-0 px-4 py-5 sm:px-7 sm:py-6 xl:px-8">
          <div className="mx-auto w-full max-w-[1500px]">
            {canOpenCurrent || isCEO ? <Outlet /> : (
              <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-[#E8E8E3] bg-white p-8 text-center shadow-sm">
                <ShieldCheck className="mx-auto size-9 text-[#9AA5B8]" />
                <h1 className="mt-4 text-xl font-semibold text-[#1D2643]">Acesso não autorizado</h1>
                <p className="mt-2 text-sm leading-relaxed text-[#778198]">A Presidência ainda não liberou este módulo para sua conta.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
