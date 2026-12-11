import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, CalendarClock, Package, Sparkles, Mic, FileText } from "lucide-react";
import { PublicPage, Container, EmptyState } from "@/components/site/PublicPage";
import { EventCard } from "@/components/site/EventCard";
import { PostItem } from "@/components/site/PostItem";
import { supabase, registrationState } from "@/lib/portal";
import { seo } from "@/lib/seo";
import heroFoto from "@/assets/elo-diretoria-capa.jpeg.asset.json";

export const Route = createFileRoute("/")({
  head: () => seo("Início", "Portal do Centro Acadêmico de Odontologia da AFYA UNIGRANRIO – Duque de Caxias: agendamentos, materiais, eventos, ligas e comunicados."),
  component: Index,
});



function Index() {
  const events = useQuery({
    queryKey: ["home-events"],
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("*").eq("published", true).gte("starts_at", new Date().toISOString()).order("starts_at").limit(3);
      if (error) throw error;
      return data;
    },
  });
  const posts = useQuery({
    queryKey: ["home-posts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("posts").select("*").eq("published", true).order("published_at", { ascending: false }).limit(3);
      if (error) throw error;
      return data;
    },
  });
  const leagues = useQuery({
    queryKey: ["home-leagues"],
    queryFn: async () => {
      const { data, error } = await supabase.from("leagues").select("id,name,area").eq("registrations_open", true).limit(4);
      if (error) throw error;
      return data;
    },
  });
  const openEvents = (events.data ?? []).filter((e) => registrationState(e).open);

  return (
    <PublicPage>
      <section aria-label="Apresentação do Diretório Acadêmico ELO" className="bg-white px-3 py-3 sm:px-5 sm:py-5">
        <div className="mx-auto grid max-w-[1440px] overflow-hidden bg-[#1D2643] text-white md:min-h-[540px] md:grid-cols-[.88fr_1.12fr]">
          <div className="flex flex-col justify-center px-6 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">AFYA UNIGRANRIO · ODONTOLOGIA</p>
            <h1 className="mt-5 max-w-[520px] text-[2.5rem] font-extrabold leading-[1.04] tracking-[-.055em] text-white sm:text-5xl lg:text-[4.35rem]">
              Conectar.<br />Representar.<br /><span className="text-[#B9C7E0]">Transformar.</span>
            </h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
              A representação dos estudantes de Odontologia AFYA UNIGRANRIO.
            </p>
            <a href="#servicos" className="mt-7 inline-flex w-fit items-center gap-4 bg-[#31487A] px-5 py-3.5 text-[10px] font-bold uppercase tracking-[.14em] text-white transition-colors hover:bg-[#43557E]">
              Conheça o portal <ArrowRight className="size-4" />
            </a>
          </div>
          <div className="relative bg-[#101522]">
            <img src={heroFoto.url} alt="Diretoria Acadêmica ELO de Odontologia reunida" fetchPriority="high" className="block h-auto w-full object-contain" />
          </div>
        </div>
      </section>

      <section id="servicos" className="scroll-mt-20 bg-white py-14 sm:py-20">
        <Container>
          <div className="mb-9 grid gap-5 md:grid-cols-[1fr_.65fr] md:items-end md:gap-12">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.23em] text-[#43557E]">Um portal feito para estudantes</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-extrabold leading-[1.05] tracking-[-.05em] text-[#1D2643] sm:text-5xl">Tudo o que movimenta a vida acadêmica.</h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-[#667085]">Acesse serviços, encontre oportunidades e acompanhe o que acontece na comunidade de Odontologia.</p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            <Link to="/agendamentos" className="group flex min-h-[148px] flex-col justify-between bg-[#1D2643] px-5 py-4 text-white transition-all duration-200 hover:bg-[#26365F] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A] sm:min-h-[158px] sm:px-5 sm:py-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[.17em] text-[#B9C7E0]">01 / ATENDIMENTO</span>
                <CalendarClock className="size-[18px] text-[#B9C7E0]" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0"><h3 className="text-[17px] font-semibold leading-tight tracking-[-.025em] text-white">Agendamentos</h3><p className="mt-1.5 max-w-[250px] text-[11px] leading-[1.45] text-white/65">Reserve um horário com o Centro Acadêmico.</p></div>
                <ArrowUpRight className="mb-0.5 size-4 shrink-0 text-[#B9C7E0] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
            <Link to="/materiais" className="group flex min-h-[148px] flex-col justify-between bg-[#1D2643] px-5 py-4 text-white transition-all duration-200 hover:bg-[#26365F] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A] sm:min-h-[158px] sm:px-5 sm:py-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[.17em] text-[#B9C7E0]">02 / APOIO ACADÊMICO</span>
                <Package className="size-[18px] text-[#B9C7E0]" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0"><h3 className="text-[17px] font-semibold leading-tight tracking-[-.025em] text-white">Banco de Materiais</h3><p className="mt-1.5 max-w-[250px] text-[11px] leading-[1.45] text-white/65">Consulte materiais disponíveis para empréstimo.</p></div>
                <ArrowUpRight className="mb-0.5 size-4 shrink-0 text-[#B9C7E0] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
            <Link to="/odonto-day" className="group flex min-h-[148px] flex-col justify-between bg-[#1D2643] px-5 py-4 text-white transition-all duration-200 hover:bg-[#26365F] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A] sm:min-h-[158px] sm:px-5 sm:py-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[.17em] text-[#B9C7E0]">03 / EVENTO</span>
                <Sparkles className="size-[18px] text-[#B9C7E0]" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0"><h3 className="text-[17px] font-semibold leading-tight tracking-[-.025em] text-white">Odonto Day</h3><p className="mt-1.5 max-w-[250px] text-[11px] leading-[1.45] text-white/65">Programação, palestrantes e inscrições.</p></div>
                <ArrowUpRight className="mb-0.5 size-4 shrink-0 text-[#B9C7E0] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
            <Link to="/eventos" className="group flex min-h-[148px] flex-col justify-between bg-[#1D2643] px-5 py-4 text-white transition-all duration-200 hover:bg-[#26365F] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A] sm:min-h-[158px] sm:px-5 sm:py-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[.17em] text-[#B9C7E0]">04 / COMUNIDADE</span>
                <Mic className="size-[18px] text-[#B9C7E0]" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0"><h3 className="text-[17px] font-semibold leading-tight tracking-[-.025em] text-white">Palestras e Eventos</h3><p className="mt-1.5 max-w-[250px] text-[11px] leading-[1.45] text-white/65">Acompanhe encontros e atividades acadêmicas.</p></div>
                <ArrowUpRight className="mb-0.5 size-4 shrink-0 text-[#B9C7E0] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
            <Link to="/ligas" className="group flex min-h-[148px] flex-col justify-between bg-[#1D2643] px-5 py-4 text-white transition-all duration-200 hover:bg-[#26365F] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A] sm:min-h-[158px] sm:px-5 sm:py-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[.17em] text-[#B9C7E0]">05 / FORMAÇÃO</span>
                <FileText className="size-[18px] text-[#B9C7E0]" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0"><h3 className="text-[17px] font-semibold leading-tight tracking-[-.025em] text-white">Ligas Acadêmicas</h3><p className="mt-1.5 max-w-[250px] text-[11px] leading-[1.45] text-white/65">Conheça grupos, áreas de atuação e oportunidades.</p></div>
                <ArrowUpRight className="mb-0.5 size-4 shrink-0 text-[#B9C7E0] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
            <Link to="/editais" className="group flex min-h-[148px] flex-col justify-between bg-[#1D2643] px-5 py-4 text-white transition-all duration-200 hover:bg-[#26365F] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A] sm:min-h-[158px] sm:px-5 sm:py-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[.17em] text-[#B9C7E0]">06 / INFORMAÇÃO</span>
                <FileText className="size-[18px] text-[#B9C7E0]" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0"><h3 className="text-[17px] font-semibold leading-tight tracking-[-.025em] text-white">Editais e Comunicados</h3><p className="mt-1.5 max-w-[250px] text-[11px] leading-[1.45] text-white/65">Avisos oficiais e prazos importantes.</p></div>
                <ArrowUpRight className="mb-0.5 size-4 shrink-0 text-[#B9C7E0] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          </div>        </Container>
      </section>

      {(openEvents.length > 0 || (leagues.data ?? []).length > 0) && (
        <section className="bg-[#1D2643] py-10 text-white md:py-12">
          <Container>
            <div className="grid gap-6 md:grid-cols-[.7fr_1.3fr] md:items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#E8BFC0]">Participe</p>
                <h2 className="mt-2 font-serif text-3xl leading-tight sm:text-4xl">O próximo passo começa aqui.</h2>
                <p className="mt-3 max-w-xs text-xs leading-6 text-white/65">Inscrições e oportunidades abertas na comunidade acadêmica.</p>
              </div>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {openEvents.map((e) => (
                  <li key={e.id}>
                    <Link to="/eventos/$id" params={{ id: e.id }} className="group flex items-center justify-between gap-3 border-b border-white/20 py-4 text-sm hover:text-[#E8BFC0]">
                      <span className="min-w-0 truncate">{e.title}</span><ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
                {(leagues.data ?? []).map((l) => (
                  <li key={l.id}>
                    <Link to="/ligas/$id" params={{ id: l.id }} className="group flex items-center justify-between gap-3 border-b border-white/20 py-4 text-sm hover:text-[#E8BFC0]">
                      <span className="min-w-0 truncate">{l.name}</span><ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      )}

      <section className="py-12 sm:py-16">
        <Container>
          <div className="flex items-end justify-between gap-4 border-b border-[#1D2643]/15 pb-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7A3B46]">Agenda acadêmica</p>
              <h2 className="mt-2 font-serif text-3xl font-medium leading-tight text-[#1D2643] sm:text-4xl">Encontros que movimentam.</h2>
            </div>
            <Link to="/eventos" className="shrink-0 text-[9px] font-bold uppercase tracking-[.12em] text-[#6D303C] hover:underline">Ver agenda <ArrowRight className="ml-1 inline size-3.5" /></Link>
          </div>
          <div className="mt-7">
            {(events.data ?? []).length === 0 ? (
              <EmptyState title="Nenhum evento agendado" text="Os próximos eventos aparecerão aqui assim que forem publicados pela diretoria." />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(events.data ?? []).map((e) => <EventCard key={e.id} e={e} />)}
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-[#FAF2E8] py-12 sm:py-16">
        <Container>
          <div className="flex items-end justify-between gap-4 border-b border-[#1D2643]/15 pb-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7A3B46]">Informação oficial</p>
              <h2 className="mt-2 font-serif text-3xl font-medium leading-tight text-[#1D2643] sm:text-4xl">Da diretoria para você.</h2>
            </div>
            <Link to="/editais" className="shrink-0 text-[9px] font-bold uppercase tracking-[.12em] text-[#6D303C] hover:underline">Todos os comunicados <ArrowRight className="ml-1 inline size-3.5" /></Link>
          </div>
          <div className="mt-7">
            {(posts.data ?? []).length === 0 ? (
              <EmptyState title="Nenhum comunicado publicado" text="Os comunicados oficiais da diretoria aparecerão aqui." />
            ) : (
              <div className="grid gap-0 divide-y divide-[#1D2643]/15 md:grid-cols-3 md:divide-x md:divide-y-0">
                {(posts.data ?? []).map((p) => <PostItem key={p.id} p={p} />)}
              </div>
            )}
          </div>
        </Container>
      </section>
    </PublicPage>
  );
}
