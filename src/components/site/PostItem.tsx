import { FileText, ExternalLink, ArrowUpRight, CalendarDays, Clock3 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { fmtDate, fmtShortDate, type Row } from "@/lib/portal";

export function PostItem({ p, full }: { p: Row<"posts">; full?: boolean }) {
  if (!full) return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E7E8E3] bg-white shadow-[0_3px_14px_rgba(24,33,59,.045)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C9D0DE] hover:shadow-[0_12px_28px_rgba(24,33,59,.09)]">
      {p.image_url ? <div className="relative aspect-[16/9] overflow-hidden bg-[#E9ECF2]"><img src={p.image_url} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" /><span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#31487A] shadow-sm">{p.category}</span></div> : <div className="relative flex h-[104px] items-end overflow-hidden bg-[#1D2643] px-5 pb-4"><div className="absolute -right-5 -top-12 size-36 rounded-full border border-white/10" /><div className="absolute -right-1 -top-6 size-24 rounded-full border border-white/10" /><div className="relative flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#D5DDF0]"><FileText className="size-4" />{p.category}</div></div>}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium text-[#818A9A]"><span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5 text-[#657493]" />{fmtDate(p.published_at)}</span>{p.deadline && <span className="inline-flex items-center gap-1.5 text-[#8B7041]"><Clock3 className="size-3.5" />Prazo: {fmtShortDate(p.deadline)}</span>}</div>
        <h3 className="mt-3 line-clamp-2 text-lg font-semibold leading-snug tracking-[-.025em] text-[#1D2643] group-hover:text-[#43557E]">{p.title}</h3>
        {p.body && <p className="mt-2 line-clamp-3 whitespace-pre-line text-[13px] leading-5 text-[#697386]">{p.body}</p>}
        <Link to="/editais/$id" params={{ id: p.id }} className="mt-auto inline-flex w-fit items-center gap-2 border-t border-[#ECEDE8] pt-4 mt-5 text-[10px] font-bold uppercase tracking-[.12em] text-[#31487A] hover:text-[#7A3B46]">Ver publicação <ArrowUpRight className="size-4" /></Link>
      </div>
    </article>
  );
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E7E8E3] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[.12em]"><span className="text-primary">{p.category}</span><span className="text-muted-foreground">· {fmtDate(p.published_at)}</span>{p.deadline && <span className="text-muted-foreground">· Prazo: {fmtShortDate(p.deadline)}</span>}</div>
      <h3 className="mt-3 text-xl font-semibold leading-tight text-[#1D2643]">{p.title}</h3>
      {p.body && <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">{p.body}</p>}
      {p.image_url && <img src={p.image_url} alt="" loading="lazy" className="mt-4 max-h-96 rounded-lg object-contain" /> }
      {(p.attachment_url || p.link_url) && <div className="mt-4 flex flex-wrap gap-4 text-sm">{p.attachment_url && <a href={p.attachment_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><FileText className="size-4" />Abrir documento</a>}{p.link_url && <a href={p.link_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><ExternalLink className="size-4" />Acessar link</a>}</div>}
    </article>
  );
}