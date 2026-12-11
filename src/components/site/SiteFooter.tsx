import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteFooter() {
  return (
    <footer className="bg-[#1D2643] text-[#FAF2E8]">
      <div className="mx-auto grid max-w-7xl gap-9 px-5 py-10 sm:px-8 md:grid-cols-[1.1fr_.9fr] md:px-10 md:py-14">
        <div>
          <div className="flex items-center gap-3.5">
            <span className="grid size-12 shrink-0 place-items-center bg-[#FAF2E8] p-1.5">
              <Brasao className="size-full" />
            </span>
            <div>
              <p className="font-serif text-lg font-semibold leading-tight sm:text-xl">Centro Acadêmico de Odontologia</p>
              <p className="mt-1 text-[8px] font-bold uppercase tracking-[.18em] text-white/55">AFYA UNIGRANRIO · Duque de Caxias/RJ</p>
            </div>
          </div>
          <p className="mt-5 max-w-md text-xs leading-6 text-white/65">Conectar, representar e transformar a experiência acadêmica dos estudantes de Odontologia.</p>
          <p className="mt-5 text-[9px] font-semibold uppercase tracking-[.2em] text-[#E8BFC0]">Conectar · Representar · Transformar</p>
        </div>
        <div className="md:pl-8">
          <p className="mb-4 text-[9px] font-semibold uppercase tracking-[.22em] text-white/50">Explore o portal</p>
          <nav className="grid grid-cols-2 gap-x-5 gap-y-3 text-[11px] sm:grid-cols-3">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="group flex items-center gap-1 text-white/75 transition-colors hover:text-[#E8BFC0]">
                {n.label}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto max-w-7xl px-5 py-3.5 text-[8px] uppercase tracking-[.13em] text-white/40 sm:px-8 md:px-10">
          © {new Date().getFullYear()} Centro Acadêmico de Odontologia · AFYA UNIGRANRIO
        </p>
      </div>
    </footer>
  );
}
