import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PublicPage, PageHeader, Container, EmptyState, Loading, StatusPill } from "@/components/site/PublicPage";
import { supabase, materialStatus } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/materiais/")({
  validateSearch: z.object({ q: z.string().optional(), cat: z.string().optional() }),
  head: () => seo("Banco de Materiais", "Catálogo de materiais disponíveis para empréstimo pelo Centro Acadêmico de Odontologia."),
  component: Page,
});

function Page() {
  const { q, cat } = Route.useSearch();
  const navigate = Route.useNavigate();
  const data = useQuery({
    queryKey: ["materials"],
    queryFn: async () => {
      const [m, c] = await Promise.all([
        supabase.from("materials").select("*, material_categories(name)").order("name"),
        supabase.from("material_categories").select("*").order("name"),
      ]);
      if (m.error) throw m.error;
      if (c.error) throw c.error;
      return { materials: m.data, categories: c.data };
    },
  });
  const term = (q ?? "").toLowerCase();
  const list = (data.data?.materials ?? []).filter((m) => (!cat || m.category_id === cat) && (!term || m.name.toLowerCase().includes(term)));

  return (
    <PublicPage>
      <PageHeader eyebrow="Serviços" title="Banco de Materiais" description="Materiais disponibilizados pelo Centro Acadêmico para empréstimo aos estudantes." />
      <Container className="py-10">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Pesquisar material"
              placeholder="Pesquisar por nome…"
              defaultValue={q ?? ""}
              onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
              className="h-11 pl-9"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip active={!cat} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, cat: undefined }) })}>Todas</Chip>
          {(data.data?.categories ?? []).map((c) => (
            <Chip key={c.id} active={cat === c.id} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, cat: c.id }) })}>{c.name}</Chip>
          ))}
        </div>
        <div className="mt-8">
          {data.isLoading ? <Loading /> : list.length === 0 ? (
            <EmptyState title="Nenhum material encontrado" text={(data.data?.materials ?? []).length === 0 ? "A diretoria ainda não cadastrou materiais." : "Tente outra busca ou categoria."} />
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {list.map((m) => {
                const st = materialStatus(m);
                return (
                  <Link key={m.id} to="/materiais/$id" params={{ id: m.id }} className="group overflow-hidden rounded-lg border border-border bg-card hover:shadow-md">
                    <div className="aspect-square bg-accent">
                      {m.photo_url ? <img src={m.photo_url} alt={m.name} loading="lazy" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-sm text-muted-foreground">Sem foto</div>}
                    </div>
                    <div className="p-3 sm:p-4">
                      <p className="text-xs text-muted-foreground">{m.material_categories?.name ?? "Sem categoria"}</p>
                      <h3 className="mt-0.5 font-sans text-base font-semibold text-navy group-hover:text-primary">{m.name}</h3>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <StatusPill tone={st === "disponível" ? "ok" : "off"}>{st}</StatusPill>
                        <span className="text-xs text-muted-foreground">{m.quantity_available} disp.</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </Container>
    </PublicPage>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`rounded-full border px-3.5 py-1.5 text-sm ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40"}`}>
      {children}
    </button>
  );
}
