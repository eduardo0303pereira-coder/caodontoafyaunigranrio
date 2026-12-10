import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PublicPage, PageHeader, Container, Loading, EmptyState } from "@/components/site/PublicPage";
import { EventDetail } from "@/components/site/EventDetail";
import { supabase, fmtDate } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/odonto-day")({
  head: () => seo("Odonto Day", "Odonto Day: programação, palestrantes, apoiadores, galeria e inscrições."),
  component: Page,
});

function Page() {
  const key = ["odonto-day"];
  const q = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("*").eq("published", true).eq("kind", "odonto_day").order("starts_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [current, ...previous] = q.data ?? [];
  return (
    <PublicPage>
      {q.isLoading ? <Loading /> : !current ? (
        <>
          <PageHeader eyebrow="Evento" title="Odonto Day" description="As informações da próxima edição serão publicadas aqui pela diretoria." />
          <Container className="py-10"><EmptyState title="Nenhuma edição publicada ainda" /></Container>
        </>
      ) : (
        <>
          <EventDetail e={current} queryKey={key} />
          {previous.length > 0 && (
            <Container className="pb-6">
              <h2 className="text-3xl font-semibold text-navy">Edições anteriores</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {previous.map((p) => (
                  <li key={p.id}>
                    <Link to="/eventos/$id" params={{ id: p.id }} className="block rounded-md border border-border bg-card p-4 hover:border-primary/40">
                      <p className="font-semibold text-navy">{p.edition ?? p.title}</p>
                      <p className="text-sm text-muted-foreground">{fmtDate(p.starts_at)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </Container>
          )}
        </>
      )}
    </PublicPage>
  );
}
