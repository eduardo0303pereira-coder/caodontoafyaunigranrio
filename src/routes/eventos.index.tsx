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
      <section aria-label="Palestras e Eventos" className="w-full bg-white p-0">
        <div className="grid w-full overflow-hidden bg-[#1D2643] text-white md:grid-cols-[.88fr_1.12fr]">
          <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">AGENDA ACADÊMICA · ELO</p>
            <h1 className="mt-3 max-w-[520px] text-[2.35rem] font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-5xl lg:text-[3.9rem]">Palestras e Eventos</h1>
            <p className="mt-4 max-w-md text-xs leading-6 text-white/70 sm:text-sm">Acompanhe as atividades promovidas pelo Centro Acadêmico e faça sua inscrição.</p>
          </div>
          <div className="relative flex min-h-[150px] items-center justify-center overflow-hidden bg-[#31487A] px-6 py-8 text-center sm:min-h-[190px]"><div className="absolute -right-12 -top-16 size-56 rounded-full border border-white/10"></div><div className="absolute -bottom-20 -left-10 size-48 rounded-full border border-white/10"></div><div className="relative"><p className="text-[10px] font-bold uppercase tracking-[.28em] text-white/55">CENTRO ACADÊMICO</p><p className="mt-2 text-5xl font-extrabold tracking-[-.08em] text-white sm:text-6xl">ELO</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-[.2em] text-white/65">Odontologia · AFYA UNIGRANRIO</p></div></div>
        </div>
      </section>

      <Container className="space-y-10 bg-[#F7F5F0] py-8 sm:py-10">
        {q.isLoading ? <Loading /> : (
          <>
            <section>
              <h2 className="text-[26px] font-semibold leading-[1.12] tracking-[-.045em] text-[#1D2643] sm:text-3xl">Próximos eventos</h2>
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
