import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase, fmtDateTime } from "@/lib/portal";

export const Route = createFileRoute("/admin/")({ component: Page });

const LABELS: Record<string, string> = {
  bookings_total: "Total de agendamentos", bookings_pending: "Agendamentos pendentes", loans_pending: "Empréstimos solicitados",
  loans_active: "Empréstimos ativos", loans_late: "Empréstimos atrasados", materials_available: "Materiais disponíveis",
  event_regs: "Inscrições em eventos", events_published: "Eventos publicados", league_apps: "Inscrições em ligas",
};

function Page() {
  const stats = useQuery({ queryKey: ["admin", "stats"], queryFn: async () => { const { data, error } = await supabase.rpc("dashboard_stats"); if (error) throw error; return data as Record<string, number>; } });
  const logs = useQuery({ queryKey: ["admin", "logs"], queryFn: async () => { const { data, error } = await supabase.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(15); if (error) throw error; return data; } });
  return (
    <div>
      <h1 className="text-3xl font-semibold text-navy">Dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {Object.entries(LABELS).map(([k, l]) => (
          <div key={k} className="rounded-lg border border-border bg-card p-5"><p className="text-sm text-muted-foreground">{l}</p><p className="mt-1 font-serif text-4xl font-semibold text-navy">{stats.data?.[k] ?? "–"}</p></div>
        ))}
      </div>
      <h2 className="mt-10 text-2xl font-semibold text-navy">Operações recentes</h2>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card text-sm">
        {(logs.data ?? []).length === 0 && <li className="p-4 text-muted-foreground">Nenhuma operação registrada.</li>}
        {(logs.data ?? []).map((l) => <li key={l.id} className="p-3">{fmtDateTime(l.created_at)} · {l.user_email} {l.action} <strong>{l.entity}</strong> {l.details}</li>)}
      </ul>
    </div>
  );
}
