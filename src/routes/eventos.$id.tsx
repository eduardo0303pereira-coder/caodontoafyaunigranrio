import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PublicPage, Container, Loading, EmptyState } from "@/components/site/PublicPage";
import { EventDetail } from "@/components/site/EventDetail";
import { supabase } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/eventos/$id")({
  head: () => seo("Evento", "Detalhes e inscrição do evento acadêmico."),
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  const key = ["event", id];
  const q = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  return (
    <PublicPage>
      {q.isLoading ? <Loading /> : !q.data ? (
        <Container className="py-10"><EmptyState title="Evento não encontrado" /><Link to="/eventos" className="mt-4 inline-block text-primary">Voltar aos eventos</Link></Container>
      ) : <EventDetail e={q.data} queryKey={key} />}
    </PublicPage>
  );
}
