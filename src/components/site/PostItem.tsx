import { FileText, ExternalLink, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { fmtDate, fmtShortDate, type Row } from "@/lib/portal";

export function PostItem({ p, full }: { p: Row<"posts">; full?: boolean }) {
  return (
    <article className="flex min-w-0 flex-col px-0 py-5 md:px-6 md:py-2 first:md:pl-0 last:md:pr-0">
      <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[.14em]">
        <span className="text-primary">{p.category}</span>
        <span className="text-muted-foreground">/ {fmtDate(p.published_at)}</span>
        {p.deadline && <span className="text-muted-foreground">/ Prazo: {fmtShortDate(p.deadline)}</span>}
      </div>
      <h3 className="mt-4 font-serif text-2xl font-semibold leading-tight text-navy">{p.title}</h3>
      {p.body && <p className={`mt-3 whitespace-pre-line text-sm leading-6 text-muted-foreground ${full ? "" : "line-clamp-4"}`}>{p.body}</p>}
      {full && p.image_url && <img src={p.image_url} alt="" loading="lazy" className="mt-4 max-h-96 object-contain" />}
      {full && (p.attachment_url || p.link_url) && (
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          {p.attachment_url && <a href={p.attachment_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><FileText className="size-4" /> Abrir documento</a>}
          {p.link_url && <a href={p.link_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><ExternalLink className="size-4" /> Acessar link</a>}
        </div>
      )}
      {!full && <Link to="/editais/$id" params={{ id: p.id }} className="mt-5 inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Ler comunicado <ArrowUpRight className="size-4" /></Link>}
    </article>
  );
}
