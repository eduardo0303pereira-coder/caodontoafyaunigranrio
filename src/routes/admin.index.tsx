import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, Package, Repeat, Sparkles, Mic, Users, ClipboardList, Activity } from "lucide-react";
import { supabase, fmtDateTime } from "@/lib/portal";

export const Route = createFileRoute("/admin/")({ component: Page });

const STATS = [
  { key: "bookings_total", label: "Reservas", to: "/admin/agendamentos", icon: CalendarClock, color: "blue" },
  { key: "bookings_pending", label: "Reservas pendentes", to: "/admin/agendamentos", icon: ClipboardList, color: "amber" },
  { key: "loans_pending", label: "Empréstimos solicitados", to: "/admin/emprestimos", icon: Repeat, color: "violet" },
  { key: "loans_active", label: "Empréstimos ativos", to: "/admin/emprestimos", icon: Package, color: "green" },
  { key: "loans_late", label: "Em atraso", to: "/admin/emprestimos", icon: Activity, color: "rose" },
  { key: "materials_available", label: "Materiais disponíveis", to: "/admin/materiais", icon: Package, color: "blue" },
  { key: "event_regs", label: "Inscrições em eventos", to: "/admin/inscricoes", icon: Users, color: "violet" },
  { key: "events_published", label: "Eventos publicados", to: "/admin/eventos", icon: Mic, color: "green" },
  { key: "league_apps", label: "Inscrições em ligas", to: "/admin/ligas", icon: Sparkles, color: "amber" },
] as const;
const COLORS: Record<string, string> = {
  blue: "bg-[#EEF1F7] text-[#43557E]", amber: "bg-[#F8F2E5] text-[#92743C]",
  violet: "bg-[#F0EEF7] text-[#6A5A91]", green: "bg-[#EAF3ED] text-[#47745A]",
  rose: "bg-[#F8ECEB] text-[#A45E59]",
};


function Page() {
  const stats = useQuery({ queryKey: ["admin", "stats"], queryFn: async () => { const { data, error } = await supabase.rpc("dashboard_stats"); if (error) throw error; return data as Record<string, number>; } });
  const logs = useQuery({ queryKey: ["admin", "logs"], queryFn: async () => { const { data, error } = await supabase.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(8); if (error) throw error; return data; } });
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#7B8497]">ELO · Afya Unigranrio</p><h1 className="mt-1 text-[27px] font-semibold tracking-tight text-[#1D2643] sm:text-[30px]">Visão geral</h1></div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E6E7E1] bg-white px-3 py-1.5 text-[11px] font-medium text-[#68738A]"><span className="size-1.5 rounded-full bg-emerald-500" />Painel ativo</div>
      </header>
      {stats.isError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">Não foi possível carregar os indicadores.</div>}
      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-[13px] font-semibold text-[#34415D]">Indicadores</h2><span className="text-[11px] text-[#929BAD]">Resumo do portal</span></div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
          {STATS.map(item => <Link key={item.key} to={item.to} className="group block rounded-xl border border-[#E8E8E3] bg-white p-3.5 shadow-[0_2px_8px_rgba(24,33,59,0.025)] transition-all hover:-translate-y-0.5 hover:border-[#C9CFDA] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#43557E] sm:p-4">
            <div className="flex items-center justify-between gap-2"><div className={`grid size-8 place-items-center rounded-lg ${COLORS[item.color]}`}><item.icon className="size-4" /></div><span className="text-xs text-[#A5ACB8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span></div>
            <p className="mt-3 text-[11px] leading-snug text-[#7A8498]">{item.label}</p>
            <p className="mt-0.5 text-[26px] font-semibold tracking-tight text-[#1D2643] tabular-nums">{stats.isLoading ? <span className="inline-block h-7 w-10 animate-pulse rounded bg-[#EEF0F4]" /> : stats.data?.[item.key] ?? "—"}</p>
          </Link>)}
        </div>
      </section>
      <section className="overflow-hidden rounded-xl border border-[#E8E8E3] bg-white">
        <div className="flex items-center justify-between border-b border-[#EEEFEA] px-4 py-3.5 sm:px-5"><div className="flex items-center gap-2"><Activity className="size-4 text-[#657493]" /><h2 className="text-[13px] font-semibold text-[#263452]">Atividade recente</h2></div><span className="text-[10px] text-[#929BAD]">Últimos registros</span></div>
        {logs.isLoading ? <div className="space-y-3 p-5"><div className="h-3 animate-pulse rounded bg-[#F0F2F6]" /><div className="h-3 animate-pulse rounded bg-[#F0F2F6]" /></div>
          : logs.error ? <p className="p-5 text-sm text-rose-600">Não foi possível carregar o histórico.</p>
          : <ul className="divide-y divide-[#EEEFEA]">{(logs.data ?? []).length === 0 && <li className="p-7 text-center text-sm text-[#929BAD]">Nenhuma atividade registrada.</li>}
            {(logs.data ?? []).map(l => <li key={l.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="min-w-0"><p className="truncate text-[12px] font-medium text-[#34415D]">{l.user_email} <span className="font-normal text-[#7D8799]">{l.action}</span> <strong className="font-semibold text-[#34415D]">{l.entity}</strong></p>{l.details && <p className="mt-0.5 truncate text-[11px] text-[#929BAD]">{l.details}</p>}</div><time className="shrink-0 text-[10px] text-[#929BAD]">{fmtDateTime(l.created_at)}</time></li>)}
          </ul>}
      </section>
    </div>
  );
}
