import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function PublicPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageHeader({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-blue">{eyebrow}</p>}
        <h1 className="mt-2 text-4xl font-semibold text-navy md:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>}
      </div>
    </section>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-4 ${className ?? ""}`}>{children}</div>;
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-lg border border-dashed border-input bg-card px-6 py-12 text-center">
      <p className="font-serif text-xl font-semibold text-navy">{title}</p>
      {text && <p className="mt-2 text-sm text-muted-foreground">{text}</p>}
    </div>
  );
}

export function Loading() {
  return <p className="py-10 text-center text-sm text-muted-foreground">Carregando…</p>;
}

export function StatusPill({ tone, children }: { tone: "ok" | "off" | "warn" | "info"; children: ReactNode }) {
  const cls = {
    ok: "bg-success/12 text-success border-success/30",
    off: "bg-muted text-muted-foreground border-border",
    warn: "bg-warning/15 text-foreground border-warning/40",
    info: "bg-accent text-primary border-primary/20",
  }[tone];
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}
