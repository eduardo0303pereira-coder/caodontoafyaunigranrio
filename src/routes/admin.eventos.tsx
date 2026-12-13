import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Construction, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/admin/eventos")({ component: Page });

function Page() {
  const Icon = CalendarDays;
  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#657493]">ELO · Painel administrativo</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#1D2643] sm:text-[34px]">Palestras e eventos</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#778198]">Organize a programação acadêmica e acompanhe os eventos do Centro Acadêmico.</p>
      </header>
      <section className="overflow-hidden rounded-2xl border border-[#E7EAF0] bg-white shadow-[0_2px_10px_rgba(24,33,59,0.025)]">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#EEF1F7] text-[#43557E]"><Icon className="size-7" /></div>
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700"><Construction className="size-3.5" /> Em preparação</div>
            <h2 className="mt-3 text-lg font-semibold text-[#263452]">Palestras e eventos</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#778198]">Reúna informações de eventos e atividades acadêmicas. Esta área ainda está em construção; nenhuma ação de gestão está disponível por enquanto.</p>
          </div>
          <div className="hidden size-10 shrink-0 items-center justify-center rounded-full bg-[#F5F6F9] text-[#9AA3B4] sm:flex"><ArrowRight className="size-4" /></div>
        </div>
        <div className="border-t border-[#EDF0F4] bg-[#FAFBFC] px-6 py-4 text-xs text-[#929BAD] sm:px-8">O conteúdo e as operações deste módulo serão disponibilizados nesta área quando a implementação for concluída.</div>
      </section>
    </div>
  );
}
