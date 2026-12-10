import { Link } from "@tanstack/react-router";
import { Brasao } from "./Brasao";
import { NAV } from "./nav";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.2fr_2fr]">
        <div className="flex items-start gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-navy-foreground p-0.5">
            <Brasao className="size-full" />
          </span>
          <div>
            <p className="font-serif text-xl font-semibold">Centro Acadêmico de Odontologia</p>
            <p className="mt-1 text-sm text-navy-foreground/70">AFYA UNIGRANRIO – Duque de Caxias/RJ</p>
          </div>
        </div>
        <nav className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="text-navy-foreground/70 hover:text-navy-foreground">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-sidebar-border">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-navy-foreground/60">
          © {new Date().getFullYear()} Centro Acadêmico de Odontologia · AFYA UNIGRANRIO – Duque de Caxias
        </p>
      </div>
    </footer>
  );
}
