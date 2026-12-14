import { FileText, ExternalLink, ArrowUpRight, CalendarDays, Clock3 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { fmtDate, fmtShortDate, type Row } from "@/lib/portal";

export function PostItem({ p, full }: { p: Row<"posts">; full?: boolean }) {
  if (!full) return (
    <article className="group grid min-w-0 grid-cols-[104px_minmax(0,1fr)] gap-4 border-b border-[#D9DDE5] py-5 sm:grid-cols-[190px_minmax(0,1fr)] sm:gap-6 sm:py-6">
      <Link to="/editais/$id" params={{ id: p.id }} aria-label={`Abrir publicação: ${p.title}`} className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-[#E9EDF4] sm:aspect-[5/4]">
        {p.image_url ? <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" /> : <div className="absolute inset-0 flex items-center justify-center bg-[#E9EDF4]"><FileText className="size-7 text-[#43557E]" /></div>}
      </Link>
      <div className="flex min-w-0 flex-col items-start py-0.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-bold uppercase tracking-[.12em] text-[#43557E]">
          <span>{p.category}</span><span className="text-[#A0A7B4]">/</span>
          <span className="inline-flex items-center gap-1 font-medium normal-case tracking-normal text-[#7B8494]"><CalendarDays className="size-3" />{fmtDate(p.published_at)}</span>
        </div>
        <Link to="/editais/$id" params={{ id: p.id }} className="mt-2 text-left text-[17px] font-semibold leading-[1.2] tracking-[-.025em] text-[#1D2643] transition-colors group-hover:text-[#43557E] sm:text-[22px]">{p.title}</Link>
        {p.body && <p className="mt-2 line-clamp-2 text-[13px] leading-[1.55] text-[#737D90] sm:text-sm">{p.body}</p>}
        {p.deadline && <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#8B7041]"><Clock3 className="size-3" />Prazo: {fmtShortDate(p.deadline)}</span>}
        <Link to="/editais/$id" params={{ id: p.id }} className="mt-auto inline-flex items-center gap-2 pt-3 text-[10px] font-extrabold uppercase tracking-[.13em] text-[#31487A] hover:text-[#1D2643]">
          Ler publicação <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </article>
  );
  return (
    <article className="flex min-w-0 flex-col border-b border-[#E1E4E9] py-5">
      <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[.12em]"><span className="text-primary">{p.category}</span><span className="text-muted-foreground">· {fmtDate(p.published_at)}</span>{p.deadline && <span className="text-muted-foreground">· Prazo: {fmtShortDate(p.deadline)}</span>}</div>
      <h3 className="mt-3 text-xl font-semibold leading-tight text-[#1D2643]">{p.title}</h3>
      {p.body && <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">{p.body}</p>}
      {p.image_url && <img src={p.image_url} alt="" loading="lazy" className="mt-4 max-h-96 rounded-lg object-contain" /> }
      {(p.attachment_url || p.link_url) && <div className="mt-4 flex flex-wrap gap-4 text-sm">{p.attachment_url && <a href={p.attachment_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><FileText className="size-4"/>Abrir documento</a>}{p.link_url && <a href={p.link_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><ExternalLink className="size-4"/>Acessar link</a>}</div>}
    </article>
  );
}
