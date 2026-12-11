import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PublicPage, Container, Loading, EmptyState } from "@/components/site/PublicPage";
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
          <section className="w-full bg-white p-0">
            <div className="grid w-full overflow-hidden bg-[#1D2643] text-white md:grid-cols-[.88fr_1.12fr]">
              <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">EVENTO ACADÊMICO · ELO</p>
                <h1 className="mt-3 max-w-[520px] text-[2.35rem] font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-5xl lg:text-[3.9rem]">Odonto Day</h1>
                <p className="mt-4 max-w-md text-xs leading-6 text-white/70 sm:text-sm">As informações da próxima edição serão publicadas aqui pela diretoria.</p>
              </div>
              <div className="relative flex min-h-[150px] items-center justify-center overflow-hidden bg-[#31487A] px-6 py-8 text-center sm:min-h-[190px]"><div className="absolute -right-12 -top-16 size-56 rounded-full border border-white/10"></div><div className="absolute -bottom-20 -left-10 size-48 rounded-full border border-white/10"></div><div className="relative"><p className="text-[10px] font-bold uppercase tracking-[.28em] text-white/55">CENTRO ACADÊMICO</p><p className="mt-2 text-5xl font-extrabold tracking-[-.08em] text-white sm:text-6xl">ELO</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-[.2em] text-white/65">Odontologia · AFYA UNIGRANRIO</p></div></div>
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
