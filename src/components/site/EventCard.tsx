import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin, ArrowUpRight, Sparkles } from "lucide-react";
import { fmtDateTime, registrationState, type Row } from "@/lib/portal";

export function EventCard({ e }: { e: Row<"events"> }) {
  const st = registrationState(e);
  const past = e.starts_at ? new Date(e.starts_at) < new Date() : false;
  const date = e.starts_at ? new Date(e.starts_at) : null;
  return (
    <Link to="/eventos/$id" params={{ id: e.id }} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_3px_14px_rgba(24,33,59,.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C9D0DE] hover:shadow-[0_12px_28px_rgba(24,33,59,.1)]">
      <div className="relative aspect-[16/9] overflow-hidden bg-[#1D2643]">
        {e.cover_url ? <img src={e.cover_url} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" /> : <div className="relative flex size-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1D2643] via-[#27375D] to-[#43557E] p-5 text-white"><div className="absolute -right-8 -top-16 size-52 rounded-full border border-white/10" /><div className="absolute -right-2 -top-10 size-36 rounded-full border border-white/10" /><Sparkles className="relative size-5 text-[#D5DDF0]" /><span className="relative max-w-[80%] text-xl font-semibold leading-tight tracking-tight">{e.kind === "odonto_day" ? "Odonto Day" : "Agenda acadêmica"}</span></div>}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#31487A] shadow-sm">{past ? "Realizado" : st.label}</span>
        {date && <div className="absolute bottom-3 right-3 min-w-[54px] rounded-xl bg-white px-2 py-1.5 text-center shadow-md"><span className="block text-[9px] font-bold uppercase tracking-wider text-[#7A8498]">{date.toLocaleDateString("pt-BR",{month:"short"})}</span><span className="block text-xl font-bold leading-none text-[#1D2643]">{date.getDate()}</span></div>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {e.speaker && <p className="mb-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#657493]">{e.speaker}</p>}
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug tracking-[-.025em] text-[#1D2643] group-hover:text-[#43557E]">{e.title}</h3>
        <div className="mt-4 space-y-2 text-xs text-[#737E91]">{e.starts_at && <p className="flex items-center gap-2"><CalendarDays className="size-3.5 shrink-0 text-[#657493]" />{fmtDateTime(e.starts_at)}</p>}{e.location && <p className="flex items-center gap-2"><MapPin className="size-3.5 shrink-0 text-[#657493]" /><span className="line-clamp-1">{e.location}</span></p>}</div>
        <span className="mt-5 flex items-center justify-between border-t border-[#ECEDE8] pt-4 text-[10px] font-bold uppercase tracking-[.12em] text-[#31487A]">Detalhes do evento <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
      </div>
    </Link>
  );
}