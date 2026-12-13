import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, CalendarClock, Package, Repeat, Sparkles, Mic, Users, ClipboardList, Activity, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { supabase, fmtDateTime } from "@/lib/portal";

export const Route = createFileRoute("/admin/")({ component: Page });

const STATS = [
  { key: "bookings_total", label: "Total de agendamentos", icon: CalendarClock, color: "blue" },
  { key: "bookings_pending", label: "Agendamentos pendentes", icon: ClipboardList, color: "amber" },
  { key: "loans_pending", label: "Empréstimos solicitados", icon: Repeat, color: "violet" },
  { key: "loans_active", label: "Empréstimos ativos", icon: Package, color: "green" },
  { key: "loans_late", label: "Empréstimos atrasados", icon: Activity, color: "rose" },
  { key: "materials_available", label: "Materiais disponíveis", icon: Package, color: "blue" },
  { key: "event_regs", label: "Inscrições em eventos", icon: Users, color: "violet" },
  { key: "events_published", label: "Eventos publicados", icon: Mic, color: "green" },
  { key: "league_apps", label: "Inscrições em ligas", icon: Sparkles, color: "amber" },
] as const;
const COLORS: Record<string, string> = {
  blue: "bg-blue-50 text-blue-700", amber: "bg-amber-50 text-amber-700",
  violet: "bg-violet-50 text-violet-700", green: "bg-emerald-50 text-emerald-700",
  rose: "bg-rose-50 text-rose-700",
};

function Page() {
  const stats = useQuery({ queryKey: ["admin", "stats"], queryFn: async () => { const { data, error } = await supabase.rpc("dashboard_stats"); if (error) throw error; return data as Record<string, number>; } });
  const logs = useQuery({ queryKey: ["admin", "logs"], queryFn: async () => { const { data, error } = await supabase.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(12); if (error) throw error; return data; } });
  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#657493]">ELO · Afya Unigranrio</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-[#1D2643] sm:text-[34px]">Visão geral</h1><p className="mt-2 text-sm text-[#778198]">Acompanhe as atividades e os indicadores do Centro Acadêmico.</p></div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E3E7EF] bg-white px-3 py-2 text-xs font-medium text-[#53617D]"><span className="size-2 rounded-full bg-emerald-500" />Painel administrativo</div>
      </header>
      {stats.isError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">Não foi possível carregar os indicadores. Verifique o acesso ao painel e tente novamente.</div>}
      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold text-[#34415D]">Indicadores do portal</h2><span className="text-xs text-[#929BAD]">Atualizados ao carregar</span></div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
          {STATS.map(item => <article key={item.key} className="rounded-2xl border border-[#E7EAF0] bg-white p-4 shadow-[0_2px_10px_rgba(24,33,59,0.025)] transition-shadow hover:shadow-md sm:p-5">
            <div className="flex items-start justify-between gap-2"><div className={`grid size-10 place-items-center rounded-xl ${COLORS[item.color]}`}><item.icon className="size-[18px]" /></div><span className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A7B5]">ELO</span></div>
            <p className="mt-4 text-xs leading-snug text-[#7A8498]">{item.label}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-[#1D2643]">{stats.isLoading ? <span className="inline-block h-8 w-12 animate-pulse rounded bg-[#EEF0F4]" /> : stats.data?.[item.key] ?? "—"}</p>
          </article>)}
        </div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-[#E7EAF0] bg-white shadow-[0_2px_10px_rgba(24,33,59,0.025)]">
        <div className="flex items-center justify-between border-b border-[#EDF0F4] px-5 py-4 sm:px-6"><div><div className="flex items-center gap-2"><Activity className="size-4 text-[#657493]" /><h2 className="text-sm font-semibold text-[#263452]">Atividade recente</h2></div><p className="mt-1 text-xs text-[#929BAD]">Últimas operações registradas no painel.</p></div><span className="rounded-full bg-[#F1F3F7] px-2.5 py-1 text-[11px] font-semibold text-[#65718A]">12 registros</span></div>
        {logs.isLoading ? <div className="space-y-3 p-6"><div className="h-4 animate-pulse rounded bg-[#F0F2F6]" /><div className="h-4 animate-pulse rounded bg-[#F0F2F6]" /><div className="h-4 animate-pulse rounded bg-[#F0F2F6]" /></div>
          : logs.error ? <p className="p-6 text-sm text-rose-600">Não foi possível carregar o histórico de atividades.</p>
          : <ul className="divide-y divide-[#EDF0F4]">{(logs.data ?? []).length === 0 && <li className="p-8 text-center text-sm text-[#929BAD]">Nenhuma operação registrada até o momento.</li>}
            {(logs.data ?? []).map(l => <li key={l.id} className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div className="min-w-0"><p className="truncate text-sm font-medium text-[#34415D]">{l.user_email} <span className="font-normal text-[#7D8799]">{l.action}</span> <strong className="font-semibold text-[#34415D]">{l.entity}</strong></p>{l.details && <p className="mt-0.5 truncate text-xs text-[#929BAD]">{l.details}</p>}</div><time className="shrink-0 text-[11px] text-[#929BAD]">{fmtDateTime(l.created_at)}</time></li>)}
          </ul>}
      </section>
    </div>
  );
}
