import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, Lock, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <header className="sticky top-0 z-40 border-b border-[#1D2643]/10 bg-[#FFFEFC]/95 text-[#1D2643] backdrop-blur">
      <div className="mx-auto flex min-h-[68px] max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6 md:min-h-[76px]">
        {pathname !== "/" && <Link to="/" aria-label="Voltar para a página inicial" title="Voltar para a página inicial" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[#43557E] transition-colors hover:bg-[#F0F2F6] hover:text-[#1D2643]">
          <ArrowLeft className="size-5" />
        </Link>}
        <Link to="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="grid size-10 shrink-0 place-items-center sm:size-11">
            <Brasao className="size-full object-contain" priority />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block font-serif text-[14px] font-semibold tracking-[-.02em] text-[#1D2643] sm:text-base lg:text-lg">Centro Acadêmico de Odontologia</span>
            <span className="mt-1 block text-[8px] font-bold uppercase tracking-[.15em] text-[#43557E] sm:text-[9px]">AFYA UNIGRANRIO · Duque de Caxias</span>
          </span>
        </Link>
        <nav className="ml-auto hidden items-center gap-0.5 xl:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }} className="whitespace-nowrap px-2 py-2 text-[10px] font-semibold text-[#43557E] transition-colors hover:text-[#7A3B46] data-[status=active]:text-[#7A3B46] 2xl:px-2.5">
              {n.label}
            </Link>
          ))}
        </nav>
        <Link to="/admin" className="ml-auto hidden shrink-0 items-center gap-2 bg-[#1D2643] px-3.5 py-2.5 text-[9px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#7A3B46] xl:ml-3 xl:inline-flex">
          <Lock className="size-3.5" /> Diretoria
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger aria-label="Abrir menu" className="ml-auto inline-flex size-10 shrink-0 items-center justify-center text-[#1D2643] transition-colors hover:bg-[#F3E7E4] xl:hidden">
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-80 border-l border-white/10 bg-[#1D2643] text-white">
            <SheetTitle className="font-serif text-xl text-white">Navegação</SheetTitle>
            <nav className="mt-7 flex flex-col">
              {NAV.map((n) => (
                <Link key={n.to} to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.to === "/" }} className="border-b border-white/10 px-2 py-4 text-sm text-white/80 hover:text-[#E8BFC0] data-[status=active]:text-[#E8BFC0]">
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
