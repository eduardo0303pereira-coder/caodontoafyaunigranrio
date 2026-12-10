import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PublicPage, PageHeader, Container, EmptyState, Loading } from "@/components/site/PublicPage";
import { EventCard } from "@/components/site/EventCard";
import { supabase } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/eventos/")({
  head: () => seo("Palestras e Eventos", "Palestras, cursos e eventos acadêmicos do Centro Acadêmico de Odontologia, com inscrição on-line."),
  component: Page,
});

function Page() {
  const q = useQuery({
    queryKey: ["events-list"],
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("*").eq("published", true).eq("kind", "evento").order("starts_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const now = new Date();
  const upcoming = (q.data ?? []).filter((e) => !e.starts_at || new Date(e.starts_at) >= now).reverse();
  const past = (q.data ?? []).filter((e) => e.starts_at && new Date(e.starts_at) < now);
  return (
    <PublicPage>
      <PageHeader eyebrow="Agenda acadêmica" title="Palestras e Eventos" description="Acompanhe as atividades promovidas pelo Centro Acadêmico e faça sua inscrição." />
      <Container className="space-y-12 py-10">
        {q.isLoading ? <Loading /> : (
          <>
            <section>
              <h2 className="text-3xl font-semibold text-navy">Próximos eventos</h2>
              <div className="mt-6">
                {upcoming.length === 0 ? <EmptyState title="Nenhum evento futuro publicado" /> : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((e) => <EventCard key={e.id} e={e} />)}</div>
                )}
              </div>
            </section>
            {past.length > 0 && (
              <section>
                <h2 className="text-3xl font-semibold text-navy">Eventos anteriores</h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{past.map((e) => <EventCard key={e.id} e={e} />)}</div>
              </section>
            )}
          </>
        )}
      </Container>
    </PublicPage>
  );
}
