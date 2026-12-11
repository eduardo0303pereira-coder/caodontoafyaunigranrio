import { Link } from "@tanstack/react-router";
import { Menu, Lock } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-[#FAF2E8] text-navy shadow-[0_3px_16px_rgba(29,38,67,.05)]">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center gap-4 px-4 py-3 lg:min-h-[88px] lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span className="grid size-12 shrink-0 place-items-center bg-white p-1 lg:size-[60px]">
            <Brasao className="size-full" priority />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block font-serif text-base font-semibold tracking-tight text-navy sm:text-lg lg:text-xl">Centro Acadêmico de Odontologia</span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[.17em] text-slate-blue sm:text-[10px] sm:tracking-[.2em]">AFYA UNIGRANRIO · Duque de Caxias</span>
          </span>
        </Link>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Link to="/admin" className="hidden items-center gap-2 border border-navy/20 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-navy transition-colors hover:bg-navy hover:text-[#FAF2E8] sm:inline-flex">
            <Lock className="size-3.5" /> Diretoria
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger aria-label="Abrir menu" className="inline-flex size-10 items-center justify-center text-navy hover:bg-navy/5 xl:hidden">
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 border-l border-white/10 bg-navy text-navy-foreground">
              <SheetTitle className="font-serif text-xl text-navy-foreground">Navegação</SheetTitle>
              <nav className="mt-7 flex flex-col">
                {NAV.map((n) => (
                  <Link key={n.to} to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.to === "/" }} className="border-b border-white/10 px-2 py-4 text-sm text-navy-foreground/80 hover:text-white data-[status=active]:text-white">
                    {n.label}
                  </Link>
                ))}
                <Link to="/admin" onClick={() => setOpen(false)} className="mt-5 inline-flex items-center gap-2 border border-white/25 px-3 py-3 text-sm">
                  <Lock className="size-4" /> Área da diretoria
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <nav className="hidden border-t border-navy/10 xl:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-8">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }} className="border-b-2 border-transparent px-4 py-3 text-[11px] font-semibold uppercase tracking-[.12em] text-slate-blue transition-colors hover:text-navy data-[status=active]:border-primary data-[status=active]:text-navy">
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
