import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PublicPage, PageHeader, Container, EmptyState, Loading, StatusPill } from "@/components/site/PublicPage";
import { supabase } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/ligas/")({
  head: () => seo("Ligas Acadêmicas", "Conheça as ligas acadêmicas de Odontologia e participe dos processos seletivos."),
  component: Page,
});

function Page() {
  const q = useQuery({
    queryKey: ["leagues"],
    queryFn: async () => {
      const { data, error } = await supabase.from("leagues").select("*").eq("published", true).order("name");
      if (error) throw error;
      return data;
    },
  });
  return (
    <PublicPage>
      <PageHeader eyebrow="Ensino, pesquisa e extensão" title="Ligas Acadêmicas" description="As ligas de Odontologia, suas áreas de atuação e os processos seletivos abertos." />
      <Container className="py-10">
        {q.isLoading ? <Loading /> : (q.data ?? []).length === 0 ? <EmptyState title="Nenhuma liga cadastrada" text="As ligas acadêmicas serão apresentadas aqui." /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(q.data ?? []).map((l) => (
              <Link key={l.id} to="/ligas/$id" params={{ id: l.id }} className="group flex gap-4 rounded-lg border border-border bg-card p-5 hover:shadow-md">
                {l.logo_url ? <img src={l.logo_url} alt="" loading="lazy" className="size-16 shrink-0 rounded-full border border-border object-cover" /> : <span className="grid size-16 shrink-0 place-items-center rounded-full bg-accent font-serif text-xl text-primary">{l.name.slice(0, 2)}</span>}
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold text-navy group-hover:text-primary">{l.name}</h3>
                  {l.area && <p className="text-sm text-muted-foreground">{l.area}</p>}
                  <div className="mt-2"><StatusPill tone={l.registrations_open ? "ok" : "off"}>{l.registrations_open ? "Inscrições abertas" : "Inscrições fechadas"}</StatusPill></div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Container>
    </PublicPage>
  );
}
