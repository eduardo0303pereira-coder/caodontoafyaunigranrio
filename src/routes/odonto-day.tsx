import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PublicPage, Container, Loading, EmptyState } from "@/components/site/PublicPage";
import { EventDetail } from "@/components/site/EventDetail";
import { supabase, fmtDate } from "@/lib/portal";
import { seo } from "@/lib/seo";
import heroFoto from "@/assets/elo-diretoria-capa.jpeg.asset.json";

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
          <section className="w-full bg-white p-0">
            <div className="grid w-full overflow-hidden bg-[#1D2643] text-white md:grid-cols-[.88fr_1.12fr]">
              <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">EVENTO ACADÊMICO · ELO</p>
                <h1 className="mt-3 max-w-[520px] text-[2.35rem] font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-5xl lg:text-[3.9rem]">Odonto Day</h1>
                <p className="mt-4 max-w-md text-xs leading-6 text-white/70 sm:text-sm">As informações da próxima edição serão publicadas aqui pela diretoria.</p>
              </div>
              <div className="relative bg-[#101522]"><img src={heroFoto.url} alt="Diretoria Acadêmica ELO de Odontologia reunida" fetchPriority="high" className="block h-auto w-full object-contain" /></div>
            </div>
          </section>
          <Container className="bg-[#F7F5F0] py-8 sm:py-10"><EmptyState title="Nenhuma edição publicada ainda" /></Container>
        </>
      ) : (
        <>
          <EventDetail e={current} queryKey={key} />
          {previous.length > 0 && (
            <Container className="bg-[#F7F5F0] pb-8">
              <h2 className="text-[26px] font-semibold leading-[1.12] tracking-[-.045em] text-[#1D2643] sm:text-3xl">Edições anteriores</h2>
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
