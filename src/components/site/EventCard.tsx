import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin, ArrowUpRight } from "lucide-react";
import { fmtDateTime, registrationState, type Row } from "@/lib/portal";
import { StatusPill } from "./PublicPage";

export function EventCard({ e }: { e: Row<"events"> }) {
  const st = registrationState(e);
  const past = e.starts_at ? new Date(e.starts_at) < new Date() : false;
  return (
    <Link to="/eventos/$id" params={{ id: e.id }} className="group flex min-w-0 flex-col border-t-2 border-navy bg-transparent transition-colors hover:border-primary">
      <div className="relative aspect-[16/9] overflow-hidden bg-[#E7EAF0]">
        {e.cover_url ? (
          <img src={e.cover_url} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
        ) : (
          <div className="grid size-full place-items-center font-serif text-3xl text-slate-blue/55">{e.kind === "odonto_day" ? "Odonto Day" : "Agenda acadêmica"}</div>
        )}
        <span className="absolute bottom-0 left-0 bg-navy px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-white">
          {past ? "Realizado" : st.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col py-5">
        {e.speaker && <p className="mb-2 text-xs uppercase tracking-wide text-slate-blue">{e.speaker}</p>}
        <h3 className="font-serif text-2xl font-semibold leading-tight text-navy group-hover:text-primary">{e.title}</h3>
        <div className="mt-auto space-y-2 pt-5 text-xs text-muted-foreground">
          {e.starts_at && <p className="flex items-center gap-2"><CalendarDays className="size-3.5 shrink-0" />{fmtDateTime(e.starts_at)}</p>}
          {e.location && <p className="flex items-center gap-2"><MapPin className="size-3.5 shrink-0" />{e.location}</p>}
        </div>
        <span className="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs font-semibold uppercase tracking-wider text-primary">Detalhes do evento <ArrowUpRight className="size-4" /></span>
      </div>
    </Link>
  );
}
