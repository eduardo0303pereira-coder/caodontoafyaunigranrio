import { FileText, ExternalLink } from "lucide-react";
import { fmtDate, fmtShortDate, type Row } from "@/lib/portal";

export function PostItem({ p, full }: { p: Row<"posts">; full?: boolean }) {
  return (
    <article className="rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-accent px-2.5 py-0.5 font-medium text-primary">{p.category}</span>
        <span className="text-muted-foreground">{fmtDate(p.published_at)}</span>
        {p.deadline && <span className="text-muted-foreground">· Prazo: {fmtShortDate(p.deadline)}</span>}
      </div>
      <h3 className="mt-2 text-xl font-semibold text-navy">{p.title}</h3>
      {p.body && <p className={`mt-2 whitespace-pre-line text-sm text-muted-foreground ${full ? "" : "line-clamp-3"}`}>{p.body}</p>}
      {full && p.image_url && <img src={p.image_url} alt="" loading="lazy" className="mt-4 max-h-96 rounded-md object-contain" />}
      {full && (p.attachment_url || p.link_url) && (
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          {p.attachment_url && (
            <a href={p.attachment_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
              <FileText className="size-4" /> Abrir documento
            </a>
          )}
          {p.link_url && (
            <a href={p.link_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
              <ExternalLink className="size-4" /> Acessar link
            </a>
          )}
        </div>
      )}
    </article>
  );
}
