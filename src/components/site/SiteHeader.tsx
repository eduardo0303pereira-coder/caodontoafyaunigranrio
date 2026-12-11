import { Link } from "@tanstack/react-router";
import { Menu, Lock } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-[#1D2643]/10 bg-white/95 text-navy backdrop-blur">
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center gap-4 px-4 py-3 md:px-6 lg:min-h-[82px]">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center bg-[#FAF2E8] p-1.5 sm:size-[50px]">
            <Brasao className="size-full" priority />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block font-serif text-[15px] font-semibold tracking-tight text-navy sm:text-lg">Centro Acadêmico de Odontologia</span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[.16em] text-slate-blue">AFYA UNIGRANRIO · Duque de Caxias</span>
          </span>
        </Link>
        <nav className="ml-auto hidden items-center gap-0.5 xl:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }} className="whitespace-nowrap px-2.5 py-2 text-[10px] font-semibold text-slate-blue transition-colors hover:text-navy data-[status=active]:text-primary 2xl:px-3 2xl:text-[11px]">
              {n.label}
            </Link>
          ))}
        </nav>
        <Link to="/admin" className="ml-auto hidden shrink-0 items-center gap-2 bg-navy px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#31487A] xl:ml-3 xl:inline-flex">
          <Lock className="size-3.5" /> Diretoria
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger aria-label="Abrir menu" className="ml-auto inline-flex size-10 shrink-0 items-center justify-center text-navy hover:bg-[#E9EDF4] xl:hidden">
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
    </header>
  );
}
