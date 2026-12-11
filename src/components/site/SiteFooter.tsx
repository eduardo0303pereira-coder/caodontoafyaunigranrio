import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, GraduationCap } from "lucide-react";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteFooter() {
  return (
    <footer className="bg-[#11182D] text-[#FAF2E8]">
      <div className="mx-auto w-full max-w-7xl px-6 pb-7 pt-12 sm:px-8 sm:pt-14">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <Link to="/" aria-label="Página inicial do Centro Acadêmico de Odontologia" className="grid size-[76px] place-items-center bg-[#FAF2E8] p-3">
            <Brasao className="size-full" />
          </Link>
          <h2 className="mt-5 text-xl font-semibold leading-tight tracking-[-.03em] text-white sm:text-2xl">
            Centro Acadêmico de Odontologia
          </h2>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">
            AFYA UNIGRANRIO · Duque de Caxias
          </p>
          <p className="mt-5 max-w-md text-xs leading-6 text-white/60 sm:text-sm">
            Representação estudantil, informação e oportunidades para a comunidade acadêmica de Odontologia.
          </p>
        </div>

        <div className="mt-12 grid gap-10 border-t border-white/10 pt-9 sm:grid-cols-2 sm:gap-12 lg:grid-cols-[1.2fr_.8fr] lg:gap-20">
          <div>
            <span className="mb-4 block h-[3px] w-12 bg-[#6D8FEA]" />
            <h3 className="mb-6 text-sm font-bold uppercase tracking-[.18em] text-white">Navegue pelo portal</h3>
            <nav aria-label="Navegação do rodapé" className="grid grid-cols-1 gap-y-3 sm:grid-cols-2 sm:gap-x-6">
              {NAV.map((n) => (
                <Link key={n.to} to={n.to} className="group flex w-fit items-center gap-2 text-sm text-white/65 transition-colors hover:text-white">
                  <span>{n.label}</span>
                  <ArrowUpRight className="size-3.5 shrink-0 text-[#8FA9F2] opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <span className="mb-4 block h-[3px] w-12 bg-[#6D8FEA]" />
            <h3 className="mb-6 text-sm font-bold uppercase tracking-[.18em] text-white">Institucional</h3>
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 size-5 shrink-0 text-[#6D8FEA]" />
                <div>
                  <p className="text-sm font-medium text-white">AFYA UNIGRANRIO</p>
                  <p className="mt-1 text-xs leading-5 text-white/55">Centro Acadêmico de Odontologia</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-[#6D8FEA]" />
                <p className="text-sm leading-6 text-white/65">Duque de Caxias · Rio de Janeiro</p>
              </div>
              <p className="pt-1 text-[10px] font-semibold uppercase tracking-[.16em] text-[#B9C7E0]">
                Conectar · Representar · Transformar
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-5 text-[9px] uppercase tracking-[.12em] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Centro Acadêmico de Odontologia</p>
          <p>AFYA UNIGRANRIO · Duque de Caxias/RJ</p>
        </div>
      </div>
    </footer>
  );
}
