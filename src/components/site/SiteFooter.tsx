import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteFooter() {
  return (
    <footer className="mt-0 bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 md:grid-cols-[1.2fr_.8fr] md:px-8 md:py-16">
        <div>
          <div className="flex items-center gap-4">
            <span className="grid size-[68px] shrink-0 place-items-center bg-[#FAF2E8] p-2">
              <Brasao className="size-full" />
            </span>
            <div>
              <p className="font-serif text-2xl font-semibold leading-tight">Centro Acadêmico<br />de Odontologia</p>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[.2em] text-navy-foreground/55">AFYA UNIGRANRIO · Duque de Caxias/RJ</p>
            </div>
          </div>
          <p className="mt-8 max-w-md border-l border-navy-foreground/35 pl-4 text-sm leading-6 text-navy-foreground/65">Representação estudantil, integração e informação para fortalecer a comunidade acadêmica de Odontologia.</p>
        </div>
        <div className="md:pl-10">
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[.22em] text-navy-foreground/55">Navegue pelo portal</p>
          <nav className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="group flex items-center gap-1 text-navy-foreground/75 transition-colors hover:text-white">
                {n.label}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="border-t border-navy-foreground/15">
        <p className="mx-auto max-w-7xl px-4 py-5 text-[10px] uppercase tracking-[.12em] text-navy-foreground/45 md:px-8">
          © {new Date().getFullYear()} Centro Acadêmico de Odontologia · AFYA UNIGRANRIO
        </p>
      </div>
    </footer>
  );
}
