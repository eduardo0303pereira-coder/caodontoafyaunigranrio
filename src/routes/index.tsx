import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, CalendarClock, CalendarDays, Package, Sparkles, Mic, FileText, Bell, Clock3 } from "lucide-react";
import { PublicPage, Container, EmptyState } from "@/components/site/PublicPage";
import { EventCard } from "@/components/site/EventCard";
import { PostItem } from "@/components/site/PostItem";
import { supabase, registrationState } from "@/lib/portal";
import { seo } from "@/lib/seo";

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
      <section aria-label="Apresentação do Diretório Acadêmico ELO" className="w-full bg-white p-0">
        <div className="grid w-full overflow-hidden bg-[#1D2643] text-white md:grid-cols-[.88fr_1.12fr]">
          <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">ELO · AFYA UNIGRANRIO</p>
            <h1 className="mt-3 max-w-[520px] text-[2.35rem] font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-5xl lg:text-[3.9rem]">
              A vida acadêmica acontece aqui.
            </h1>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[.16em] text-white/65">Odontologia · Duque de Caxias</p>

          </div>
          <div className="relative bg-[#101522]">
            <img src="/foto-equipe-2.jpeg" alt="Diretoria Acadêmica ELO de Odontologia reunida" fetchPriority="high" className="block h-auto w-full object-contain" />
          </div>
        </div>
      </section>

      <section id="servicos" className="scroll-mt-20 bg-[#F7F5F0] py-9 sm:py-12">
        <Container>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#43557E]">Acesso rápido</p>
              <h2 className="mt-1 text-2xl font-bold tracking-[-.04em] text-[#1D2643] sm:text-3xl">Explore o portal</h2>
            </div>
            <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-[#667085] sm:block">Serviços · Comunidade · Informação</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <Link to="/agendamentos" className="group flex min-h-[112px] flex-col items-start justify-between gap-3 rounded-md border border-[#1D2643]/10 bg-white p-3.5 text-[#1D2643] transition-all hover:-translate-y-0.5 hover:border-[#43557E]/40 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A]">
              <CalendarClock className="size-5 shrink-0 text-[#43557E]" />
              <div className="min-w-0 flex-1"><span className="block text-[8px] font-semibold uppercase tracking-[.15em] text-[#667085]">01 / Atendimento</span><h3 className="mt-1 text-[13px] font-semibold leading-tight text-[#1D2643]">Agendamentos</h3><p className="hidden">Reserve um horário com o Centro Acadêmico.</p></div>
              <ArrowUpRight className="size-4 shrink-0 text-[#667085] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link to="/materiais" className="group flex min-h-[112px] flex-col items-start justify-between gap-3 rounded-md border border-[#1D2643]/10 bg-white p-3.5 text-[#1D2643] transition-all hover:-translate-y-0.5 hover:border-[#43557E]/40 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A]">
              <Package className="size-5 shrink-0 text-[#43557E]" />
              <div className="min-w-0 flex-1"><span className="block text-[8px] font-semibold uppercase tracking-[.15em] text-[#667085]">02 / Apoio acadêmico</span><h3 className="mt-1 truncate whitespace-nowrap text-[13px] font-semibold leading-tight text-[#1D2643]">Banco de Materiais</h3><p className="hidden">Consulte materiais disponíveis para empréstimo.</p></div>
              <ArrowUpRight className="size-4 shrink-0 text-[#667085] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link to="/odonto-day" className="group flex min-h-[112px] flex-col items-start justify-between gap-3 rounded-md border border-[#1D2643]/10 bg-white p-3.5 text-[#1D2643] transition-all hover:-translate-y-0.5 hover:border-[#43557E]/40 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A]">
              <Sparkles className="size-5 shrink-0 text-[#43557E]" />
              <div className="min-w-0 flex-1"><span className="block text-[8px] font-semibold uppercase tracking-[.15em] text-[#667085]">03 / Evento</span><h3 className="mt-1 text-[13px] font-semibold leading-tight text-[#1D2643]">Odonto Day</h3><p className="hidden">Programação, palestrantes e inscrições.</p></div>
              <ArrowUpRight className="size-4 shrink-0 text-[#667085] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link to="/eventos" className="group flex min-h-[112px] flex-col items-start justify-between gap-3 rounded-md border border-[#1D2643]/10 bg-white p-3.5 text-[#1D2643] transition-all hover:-translate-y-0.5 hover:border-[#43557E]/40 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A]">
              <Mic className="size-5 shrink-0 text-[#43557E]" />
              <div className="min-w-0 flex-1"><span className="block text-[8px] font-semibold uppercase tracking-[.15em] text-[#667085]">04 / Comunidade</span><h3 className="mt-1 text-[13px] font-semibold leading-tight text-[#1D2643]">Palestras e Eventos</h3><p className="hidden">Acompanhe encontros e atividades acadêmicas.</p></div>
              <ArrowUpRight className="size-4 shrink-0 text-[#667085] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link to="/ligas" className="group flex min-h-[112px] flex-col items-start justify-between gap-3 rounded-md border border-[#1D2643]/10 bg-white p-3.5 text-[#1D2643] transition-all hover:-translate-y-0.5 hover:border-[#43557E]/40 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A]">
              <FileText className="size-5 shrink-0 text-[#43557E]" />
              <div className="min-w-0 flex-1"><span className="block text-[8px] font-semibold uppercase tracking-[.15em] text-[#667085]">05 / Formação</span><h3 className="mt-1 text-[13px] font-semibold leading-tight text-[#1D2643]">Ligas Acadêmicas</h3><p className="hidden">Conheça grupos, áreas de atuação e oportunidades.</p></div>
              <ArrowUpRight className="size-4 shrink-0 text-[#667085] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link to="/editais" className="group flex min-h-[112px] flex-col items-start justify-between gap-3 rounded-md border border-[#1D2643]/10 bg-white p-3.5 text-[#1D2643] transition-all hover:-translate-y-0.5 hover:border-[#43557E]/40 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31487A]">
              <FileText className="size-5 shrink-0 text-[#43557E]" />
              <div className="min-w-0 flex-1"><span className="block text-[8px] font-semibold uppercase tracking-[.15em] text-[#667085]">06 / Informação</span><h3 className="mt-1 text-[13px] font-semibold leading-tight text-[#1D2643]">Editais e Comunicados</h3><p className="hidden">Avisos oficiais e prazos importantes.</p></div>
              <ArrowUpRight className="size-4 shrink-0 text-[#667085] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </Container>
      </section>

      {(openEvents.length > 0 || (leagues.data ?? []).length > 0) && (
        <section className="bg-[#F7F5F0] py-8 text-[#1D2643] md:py-10">
          <Container>
            <div className="grid gap-6 md:grid-cols-[.7fr_1.3fr] md:items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#43557E]">Participe</p>
                <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-[-.04em] sm:text-3xl">O próximo passo começa aqui.</h2>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#667085]">Oportunidades abertas</p>
              </div>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {openEvents.map((e) => (
                  <li key={e.id}>
                    <Link to="/eventos/$id" params={{ id: e.id }} className="group flex items-center justify-between gap-3 border-b border-[#1D2643]/15 py-3.5 text-sm hover:text-[#43557E]">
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

      <section className="bg-[#F7F5F0] py-10 sm:py-14">
        <Container>
          {(events.data ?? []).length === 0 ? (
            <div className="relative isolate overflow-hidden rounded-[24px] bg-[#1D2643] px-6 py-8 text-white shadow-[0_16px_38px_rgba(29,38,67,.12)] sm:px-10 sm:py-10">
              <div className="pointer-events-none absolute -right-14 -top-24 -z-10 size-72 rounded-full border border-white/10 sm:size-96" />
              <div className="pointer-events-none absolute -right-2 -top-12 -z-10 size-52 rounded-full border border-white/10 sm:size-72" />
              <div className="flex max-w-2xl flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#D9E2F4]"><CalendarDays className="size-7" /></div>
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-[9px] font-bold uppercase tracking-[.16em] text-[#D9E2F4]"><Clock3 className="size-3" /> Programação em atualização</span>
                  <h3 className="mt-3 text-2xl font-semibold tracking-[-.035em] sm:text-3xl">Novos encontros em breve.</h3>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-white/65">Assim que a diretoria divulgar as próximas atividades, elas estarão disponíveis nesta agenda.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(events.data ?? []).map((e) => <EventCard key={e.id} e={e} />)}
            </div>
          )}
        </Container>
      </section>

      <section className="bg-[#F7F5F0] py-10 sm:py-14">
        <Container>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#43557E]">Fique por dentro</p>
              <h2 className="mt-2 text-2xl font-bold tracking-[-.04em] text-[#1D2643] sm:text-3xl">Comunicados e editais</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#737D90]">Informações, avisos e oportunidades importantes para a comunidade acadêmica.</p>
            </div>
            <Link to="/editais" className="inline-flex w-fit items-center gap-2 border-b border-[#31487A]/35 pb-1.5 text-[10px] font-extrabold uppercase tracking-[.14em] text-[#31487A] transition-colors hover:border-[#1D2643] hover:text-[#1D2643]">Acessar todas as publicações <ArrowUpRight className="size-4" /></Link>
          </div>
          {(posts.data ?? []).length === 0 ? (
            <div className="mt-7 border-y border-[#D9DDE5] py-6 text-sm text-[#70798A]">As informações oficiais da diretoria serão publicadas aqui.</div>
          ) : (
            <div className="mt-7 border-y border-[#D9DDE5]">
              {(posts.data ?? []).map((p, index) => (
                <Link key={p.id} to="/editais/$id" params={{ id: p.id }} className="group grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[#D9DDE5] py-5 last:border-b-0 sm:grid-cols-[54px_minmax(0,1fr)_auto] sm:gap-5 sm:py-6">
                  <span className="flex size-10 items-center justify-center rounded-full bg-[#E9EAF0] text-[#43557E] sm:size-12"><FileText className="size-4 sm:size-[18px]" /></span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] font-bold uppercase tracking-[.14em] text-[#66738D]">
                      <span>{p.category}</span>
                      <span className="text-[#A0A7B4]">·</span>
                      <span className="font-medium normal-case tracking-normal">{p.published_at ? new Date(p.published_at).toLocaleDateString("pt-BR") : ""}</span>
                    </span>
                    <span className="mt-1.5 block truncate text-[15px] font-semibold leading-snug text-[#1D2643] transition-colors group-hover:text-[#43557E] sm:text-lg">{p.title}</span>
                    {p.body && <span className="mt-1 block line-clamp-1 text-xs leading-5 text-[#737D90] sm:text-sm">{p.body}</span>}
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-[#7B8494] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#31487A] sm:size-5" />
                </Link>
              ))}
            </div>
          )}
        </Container>
      </section>
    </PublicPage>
  );
}
