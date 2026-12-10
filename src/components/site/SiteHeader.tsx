import { Link } from "@tanstack/react-router";
import { Menu, Lock } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-sidebar-border bg-navy text-navy-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 lg:h-20">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-navy-foreground p-0.5 lg:size-14">
            <Brasao className="size-full" priority />
          </span>
          <span className="hidden min-w-0 leading-tight sm:block">
            <span className="block font-serif text-lg font-semibold tracking-wide lg:text-xl">Centro Acadêmico de Odontologia</span>
            <span className="block text-[11px] uppercase tracking-[0.2em] text-navy-foreground/70">AFYA UNIGRANRIO · Duque de Caxias</span>
          </span>
          <span className="font-serif text-lg font-semibold sm:hidden">CA Odontologia</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/admin"
            className="hidden items-center gap-1.5 rounded-md border border-navy-foreground/25 px-3 py-1.5 text-xs font-medium text-navy-foreground/90 transition-colors hover:bg-navy-foreground/10 sm:inline-flex"
          >
            <Lock className="size-3.5" /> Área da diretoria
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Abrir menu"
              className="inline-flex size-10 items-center justify-center rounded-md hover:bg-navy-foreground/10 xl:hidden"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-navy text-navy-foreground">
              <SheetTitle className="font-serif text-xl text-navy-foreground">Menu</SheetTitle>
              <nav className="mt-6 flex flex-col">
                {NAV.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    activeOptions={{ exact: n.to === "/" }}
                    className="rounded-md px-3 py-3 text-sm text-navy-foreground/80 hover:bg-navy-foreground/10 data-[status=active]:bg-navy-foreground/10 data-[status=active]:text-navy-foreground"
                  >
                    {n.label}
                  </Link>
                ))}
                <Link to="/admin" onClick={() => setOpen(false)} className="mt-4 inline-flex items-center gap-2 rounded-md border border-navy-foreground/25 px-3 py-3 text-sm">
                  <Lock className="size-4" /> Área da diretoria
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <nav className="hidden border-t border-sidebar-border xl:block">
        <div className="mx-auto flex max-w-7xl gap-1 px-4">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="border-b-2 border-transparent px-3 py-2.5 text-[13px] text-navy-foreground/75 transition-colors hover:text-navy-foreground data-[status=active]:border-navy-foreground data-[status=active]:text-navy-foreground"
            >
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
