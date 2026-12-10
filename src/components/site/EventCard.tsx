import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin } from "lucide-react";
import { fmtDateTime, registrationState, type Row } from "@/lib/portal";
import { StatusPill } from "./PublicPage";

export function EventCard({ e }: { e: Row<"events"> }) {
  const st = registrationState(e);
  const past = e.starts_at ? new Date(e.starts_at) < new Date() : false;
  return (
    <Link
      to="/eventos/$id"
      params={{ id: e.id }}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md"
    >
      <div className="aspect-[16/9] bg-accent">
        {e.cover_url ? (
          <img src={e.cover_url} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <div className="grid size-full place-items-center font-serif text-2xl text-slate-blue/60">{e.kind === "odonto_day" ? "Odonto Day" : "Evento"}</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div>{past ? <StatusPill tone="off">Realizado</StatusPill> : <StatusPill tone={st.open ? "ok" : "off"}>{st.label}</StatusPill>}</div>
        <h3 className="text-xl font-semibold leading-snug text-navy group-hover:text-primary">{e.title}</h3>
        {e.speaker && <p className="text-sm text-muted-foreground">{e.speaker}</p>}
        <div className="mt-auto space-y-1 pt-2 text-sm text-muted-foreground">
          {e.starts_at && (
            <p className="flex items-center gap-2"><CalendarDays className="size-4 shrink-0" /> {fmtDateTime(e.starts_at)}</p>
          )}
          {e.location && (
            <p className="flex items-center gap-2"><MapPin className="size-4 shrink-0" /> {e.location}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
