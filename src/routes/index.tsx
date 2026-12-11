import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, CalendarClock, Package, Sparkles, Mic, Users, FileText } from "lucide-react";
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

const SERVICES = [
  { to: "/agendamentos", icon: CalendarClock, title: "Agendamentos", text: "Reserve um horário com o Centro Acadêmico.", number: "01", featured: true },
  { to: "/materiais", icon: Package, title: "Banco de Materiais", text: "Consulte e solicite materiais para empréstimo.", number: "02", featured: true },
  { to: "/odonto-day", icon: Sparkles, title: "Odonto Day", text: "Programação, palestrantes e inscrições do evento.", number: "03", featured: true },
  { to: "/eventos", icon: Mic, title: "Palestras e Eventos", text: "Acompanhe a agenda acadêmica.", number: "04" },
  { to: "/ligas", icon: Users, title: "Ligas Acadêmicas", text: "Conheça as ligas e oportunidades.", number: "05" },
  { to: "/editais", icon: FileText, title: "Editais e Comunicados", text: "Avisos oficiais e prazos importantes.", number: "06" },
] as const;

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
      <section aria-label="Apresentação do Diretório Acadêmico ELO" className="bg-white px-2 pb-3 pt-2 sm:px-4 sm:pb-5 sm:pt-4">
        <div className="relative mx-auto grid min-h-[590px] max-w-[1480px] overflow-hidden bg-[#101522] text-white md:min-h-[650px] md:grid-cols-[.92fr_1.08fr]">
          <div className="relative z-10 flex flex-col justify-center px-6 pb-36 pt-10 sm:px-10 sm:pb-40 sm:pt-14 lg:px-14 lg:pb-44">
            <p className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.25em] text-[#C3D0E7]">
              <span className="h-px w-8 bg-[#C3D0E7]" /> AFYA UNIGRANRIO · ODONTOLOGIA
            </p>
            <h1 className="mt-7 max-w-[650px] text-[2.9rem] font-extrabold leading-[.99] tracking-[-.065em] text-white sm:text-6xl lg:text-[5.25rem]">
              A força de<br />uma comunidade.<br /><span className="text-[#AFC2E6]">A voz de todos.</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-white/70 sm:text-base">
              O Centro Acadêmico conecta estudantes, representa ideias e cria oportunidades para transformar a experiência na Odontologia.
            </p>
            <a href="#servicos" className="mt-7 inline-flex w-fit items-center gap-5 bg-[#31487A] px-5 py-3.5 text-[10px] font-extrabold uppercase tracking-[.16em] text-white transition-colors hover:bg-[#43557E]">
              Explore o portal <ArrowRight className="size-4" />
            </a>
            <p className="mt-8 text-[9px] font-bold uppercase tracking-[.2em] text-white/40">Conectar · Representar · Transformar</p>
          </div>
          <div className="absolute inset-y-0 right-0 w-full md:relative md:w-auto">
            <img src={heroFoto.url} alt="Diretoria Acadêmica ELO de Odontologia reunida" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[center_35%] opacity-55 md:opacity-100" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#101522] via-[#101522]/65 to-transparent md:from-[#101522]/80 md:via-[#101522]/15 md:to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#101522]/85 to-transparent md:h-52" />
            <div className="absolute bottom-7 left-6 right-6 flex items-end justify-between border-t border-white/35 pt-4 text-[9px] font-bold uppercase tracking-[.18em] text-white/85 sm:left-10 sm:right-10 md:bottom-8">
              <span>Diretoria acadêmica ELO</span><span>Duque de Caxias · RJ</span>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 z-20 grid grid-cols-3 gap-px bg-white/15 md:left-8 md:right-8">
            <Link to="/agendamentos" className="group flex min-h-[86px] flex-col justify-between bg-[#F8F7F3] p-3 text-[#1D2643] transition-colors hover:bg-[#E8EDF5] sm:min-h-[102px] sm:p-4">
              <span className="text-[8px] font-extrabold uppercase tracking-[.17em] text-[#65728D]">01 · Serviço</span>
              <span className="flex items-center justify-between gap-1 text-[11px] font-bold sm:text-sm">Agendamentos <ArrowUpRight className="size-4 shrink-0" /></span>
            </Link>
            <Link to="/materiais" className="group flex min-h-[86px] flex-col justify-between bg-[#E8EDF5] p-3 text-[#1D2643] transition-colors hover:bg-white sm:min-h-[102px] sm:p-4">
              <span className="text-[8px] font-extrabold uppercase tracking-[.17em] text-[#65728D]">02 · Acervo</span>
              <span className="flex items-center justify-between gap-1 text-[11px] font-bold sm:text-sm">Banco de Materiais <ArrowUpRight className="size-4 shrink-0" /></span>
            </Link>
            <Link to="/odonto-day" className="group flex min-h-[86px] flex-col justify-between bg-[#31487A] p-3 text-white transition-colors hover:bg-[#43557E] sm:min-h-[102px] sm:p-4">
              <span className="text-[8px] font-extrabold uppercase tracking-[.17em] text-white/65">03 · Encontro</span>
              <span className="flex items-center justify-between gap-1 text-[11px] font-bold sm:text-sm">Odonto Day <ArrowUpRight className="size-4 shrink-0" /></span>
            </Link>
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

          <div className="grid auto-rows-[minmax(150px,auto)] grid-cols-1 gap-3 md:grid-cols-12">
            <Link to="/eventos" className="group relative flex min-h-[250px] flex-col justify-between overflow-hidden bg-[#1D2643] p-6 text-white transition-colors hover:bg-[#26365F] md:col-span-5 md:row-span-2 md:min-h-[370px] sm:p-8">
              <div className="flex items-start justify-between">
                <span className="text-[9px] font-extrabold uppercase tracking-[.2em] text-white/55">01 / Comunidade</span>
                <Mic className="size-6 text-[#B9C9E5]" />
              </div>
              <div>
                <h3 className="max-w-sm text-3xl font-extrabold leading-[1.04] tracking-[-.045em] sm:text-4xl">Ideias que viram encontros.</h3>
                <p className="mt-3 max-w-xs text-xs leading-6 text-white/65">Palestras, eventos e experiências que aproximam nossa comunidade.</p>
                <span className="mt-6 inline-flex items-center gap-3 text-[9px] font-extrabold uppercase tracking-[.17em]">Ver eventos <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></span>
              </div>
            </Link>
            <Link to="/ligas" className="group flex min-h-[175px] flex-col justify-between bg-[#E8EDF5] p-5 text-[#1D2643] transition-colors hover:bg-[#DCE4F1] md:col-span-7 md:flex-row md:items-end md:p-7">
              <div>
                <span className="text-[9px] font-extrabold uppercase tracking-[.2em] text-[#65728D]">02 / Formação</span>
                <h3 className="mt-5 text-2xl font-extrabold tracking-[-.04em] sm:text-3xl">Ligas acadêmicas</h3>
                <p className="mt-2 max-w-sm text-xs leading-5 text-[#596780]">Conheça grupos, áreas de atuação e oportunidades.</p>
              </div>
              <span className="mt-5 grid size-11 shrink-0 place-items-center bg-[#31487A] text-white"><ArrowUpRight className="size-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></span>
            </Link>
            <Link to="/editais" className="group flex min-h-[175px] flex-col justify-between bg-[#F1EEE8] p-5 text-[#1D2643] transition-colors hover:bg-[#E9E3D9] md:col-span-4 md:p-6">
              <div className="flex items-start justify-between">
                <span className="text-[9px] font-extrabold uppercase tracking-[.2em] text-[#7A3B46]">03 / Informação</span>
                <FileText className="size-5 text-[#7A3B46]" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <div><h3 className="text-xl font-extrabold tracking-[-.035em]">Editais e comunicados</h3><p className="mt-2 text-xs leading-5 text-[#667085]">Avisos oficiais e prazos importantes.</p></div>
                <ArrowUpRight className="mb-1 size-5 shrink-0 text-[#7A3B46] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </Link>
            <Link to="/odonto-day" className="group flex min-h-[175px] flex-col justify-between bg-[#31487A] p-5 text-white transition-colors hover:bg-[#43557E] md:col-span-4 md:p-6">
              <div className="flex items-start justify-between">
                <span className="text-[9px] font-extrabold uppercase tracking-[.2em] text-white/60">04 / Experiência</span>
                <Sparkles className="size-5 text-white" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <div><h3 className="text-xl font-extrabold tracking-[-.035em]">Odonto Day</h3><p className="mt-2 text-xs leading-5 text-white/70">Programação, palestrantes e inscrições.</p></div>
                <ArrowUpRight className="mb-1 size-5 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Link to="/agendamentos" className="group flex items-center justify-between gap-4 border border-[#1D2643]/15 px-5 py-5 text-[#1D2643] transition-colors hover:bg-[#F5F6F8]">
              <span className="flex items-center gap-4"><CalendarClock className="size-5 text-[#31487A]" /><span><span className="block text-sm font-extrabold">Agendamentos</span><span className="mt-1 block text-[11px] text-[#667085]">Reserve um horário com o Centro Acadêmico.</span></span></span><ArrowUpRight className="size-4 shrink-0 text-[#31487A] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
            <Link to="/materiais" className="group flex items-center justify-between gap-4 border border-[#1D2643]/15 px-5 py-5 text-[#1D2643] transition-colors hover:bg-[#F5F6F8]">
              <span className="flex items-center gap-4"><Package className="size-5 text-[#31487A]" /><span><span className="block text-sm font-extrabold">Banco de Materiais</span><span className="mt-1 block text-[11px] text-[#667085]">Consulte materiais disponíveis para empréstimo.</span></span></span><ArrowUpRight className="size-4 shrink-0 text-[#31487A] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
          </div>
        </Container>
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
