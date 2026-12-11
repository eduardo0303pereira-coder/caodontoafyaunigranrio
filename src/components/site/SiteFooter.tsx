import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteFooter() {
  return (
    <footer className="mt-0 bg-[#1D2643] text-[#FAF2E8]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.1fr_.9fr] md:px-6 md:py-14">
        <div>
          <div className="flex items-center gap-4">
            <span className="grid size-[58px] shrink-0 place-items-center bg-[#FAF2E8] p-2">
              <Brasao className="size-full" />
            </span>
            <div>
              <p className="font-serif text-xl font-semibold leading-tight sm:text-2xl">Centro Acadêmico de Odontologia</p>
              <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[.2em] text-white/55">AFYA UNIGRANRIO · Duque de Caxias/RJ</p>
            </div>
          </div>
          <p className="mt-6 max-w-md text-sm leading-6 text-white/65">Conectar, representar e transformar a experiência acadêmica dos estudantes de Odontologia.</p>
        </div>
        <div className="md:pl-8">
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[.22em] text-white/55">Explore o portal</p>
          <nav className="grid grid-cols-2 gap-x-5 gap-y-3 text-xs sm:grid-cols-3">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="group flex items-center gap-1 text-white/75 transition-colors hover:text-white">
                {n.label}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto max-w-7xl px-4 py-4 text-[9px] uppercase tracking-[.13em] text-white/45 md:px-6">
          © {new Date().getFullYear()} Centro Acadêmico de Odontologia · AFYA UNIGRANRIO
        </p>
      </div>
    </footer>
  );
}
