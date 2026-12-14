import { FileText, ExternalLink, ArrowUpRight, CalendarDays, Clock3 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { fmtDate, fmtShortDate, type Row } from "@/lib/portal";

export function PostItem({ p, full }: { p: Row<"posts">; full?: boolean }) {
  if (!full) return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#E1E3E8] bg-white shadow-[0_8px_24px_rgba(29,38,67,.055)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(29,38,67,.11)]">
      <Link to="/editais/$id" params={{ id: p.id }} aria-label={`Abrir publicação: ${p.title}`} className="relative block aspect-[16/9] w-full overflow-hidden bg-[#1D2643]">
        {p.image_url ? <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]" /> : <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-[#1D2643] via-[#2B3B61] to-[#43557E]"><div className="absolute -right-8 -top-16 size-52 rounded-full border border-white/10"/><div className="absolute -right-1 -top-10 size-36 rounded-full border border-white/10"/><FileText className="absolute bottom-5 left-5 size-7 text-white/75"/></div>}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111A30]/35 via-transparent to-[#111A30]/10"/>
        <span className="absolute left-4 top-4 rounded-full bg-white px-3.5 py-2 text-[9px] font-extrabold uppercase tracking-[.15em] text-[#31487A] shadow-sm">{p.category}</span>
      </Link>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-[#7B8494]">
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5 text-[#657493]"/>{fmtDate(p.published_at)}</span>
          {p.deadline && <span className="inline-flex items-center gap-1.5 text-[#8B7041]"><Clock3 className="size-3.5"/><span>Prazo: {fmtShortDate(p.deadline)}</span></span>}
        </div>
        <h3 className="mt-3 line-clamp-2 text-[21px] font-semibold leading-[1.18] tracking-[-.035em] text-[#1D2643] group-hover:text-[#43557E]">{p.title}</h3>
        {p.body && <p className="mt-2.5 line-clamp-3 whitespace-pre-line text-sm leading-[1.65] text-[#697386]">{p.body}</p>}
        <div className="mt-auto pt-5">
          <Link to="/editais/$id" params={{ id: p.id }} className="inline-flex min-h-11 w-full items-center justify-between rounded-full border border-[#D9DFEA] bg-white px-4 text-[10px] font-extrabold uppercase tracking-[.13em] text-[#31487A] transition-colors hover:border-[#31487A] hover:bg-[#F4F6FA]">
            <span>Ver publicação completa</span><ArrowUpRight className="size-4"/>
          </Link>
        </div>
      </div>
    </article>
  );
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E7E8E3] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[.12em]"><span className="text-primary">{p.category}</span><span className="text-muted-foreground">· {fmtDate(p.published_at)}</span>{p.deadline && <span className="text-muted-foreground">· Prazo: {fmtShortDate(p.deadline)}</span>}</div>
      <h3 className="mt-3 text-xl font-semibold leading-tight text-[#1D2643]">{p.title}</h3>
      {p.body && <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">{p.body}</p>}
      {p.image_url && <img src={p.image_url} alt="" loading="lazy" className="mt-4 max-h-96 rounded-lg object-contain" /> }
      {(p.attachment_url || p.link_url) && <div className="mt-4 flex flex-wrap gap-4 text-sm">{p.attachment_url && <a href={p.attachment_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><FileText className="size-4"/>Abrir documento</a>}{p.link_url && <a href={p.link_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><ExternalLink className="size-4"/>Acessar link</a>}</div>}
    </article>
  );
}