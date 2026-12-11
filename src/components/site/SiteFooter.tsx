import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteFooter() {
  return (
    <footer className="bg-[#1D2643] text-[#FAF2E8]">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-12 sm:px-8 sm:pt-16 md:px-10">
        <div className="grid gap-10 border-b border-white/15 pb-10 md:grid-cols-12 md:gap-8 md:pb-12">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center bg-[#FAF2E8] p-2">
                <Brasao className="size-full" />
              </span>
              <span className="block">
                <span className="block font-serif text-lg leading-tight sm:text-xl">Centro Acadêmico<br className="hidden sm:block" /> de Odontologia</span>
                <span className="mt-2 block text-[9px] font-bold uppercase tracking-[.18em] text-[#C5D0E4]">AFYA UNIGRANRIO</span>
              </span>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
              Representação estudantil, informação e oportunidades para quem constrói a Odontologia todos os dias.
            </p>
          </div>

          <div className="md:col-span-4 md:pl-4">
            <p className="mb-5 text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">Navegue pelo portal</p>
            <nav aria-label="Navegação do rodapé" className="grid grid-cols-2 gap-x-5 gap-y-4">
              {NAV.map((n) => (
                <Link key={n.to} to={n.to} className="group flex items-center gap-1.5 text-xs text-white/75 transition-colors hover:text-white">
                  <span>{n.label}</span>
                  <ArrowUpRight className="size-3 shrink-0 text-[#B9C7E0] opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ))}
            </nav>
          </div>

          <div className="border-t border-white/15 pt-7 md:col-span-3 md:border-l md:border-t-0 md:pl-7 md:pt-0">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">Nossa instituição</p>
            <p className="mt-5 font-serif text-xl leading-snug">AFYA UNIGRANRIO</p>
            <p className="mt-2 text-xs leading-6 text-white/65">Duque de Caxias · Rio de Janeiro</p>
            <p className="mt-7 text-[9px] font-bold uppercase tracking-[.17em] text-[#C5D0E4]">Conectar · Representar · Transformar</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-5 text-[9px] uppercase tracking-[.12em] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Centro Acadêmico de Odontologia</p>
          <p>AFYA UNIGRANRIO · Duque de Caxias/RJ</p>
        </div>
      </div>
    </footer>
  );
}
