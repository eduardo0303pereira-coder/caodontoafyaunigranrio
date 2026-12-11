import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarClock, Package, Sparkles, Mic, Users, FileText } from "lucide-react";
import { PublicPage, Container, EmptyState } from "@/components/site/PublicPage";
import { Brasao } from "@/components/site/Brasao";
import { EventCard } from "@/components/site/EventCard";
import { PostItem } from "@/components/site/PostItem";
import { supabase, registrationState } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => seo("Início", "Portal do Centro Acadêmico de Odontologia da AFYA UNIGRANRIO – Duque de Caxias: agendamentos, materiais, eventos, ligas e comunicados."),
  component: Index,
});

const SERVICES = [
  { to: "/agendamentos", icon: CalendarClock, title: "Agendamentos", text: "Reserve um horário com o Centro Acadêmico." },
  { to: "/materiais", icon: Package, title: "Banco de Materiais", text: "Consulte e solicite materiais para empréstimo." },
  { to: "/odonto-day", icon: Sparkles, title: "Odonto Day", text: "Programação, palestrantes e inscrições do evento." },
  { to: "/eventos", icon: Mic, title: "Palestras e Eventos", text: "Atividades acadêmicas com inscrição on-line." },
  { to: "/ligas", icon: Users, title: "Ligas Acadêmicas", text: "Conheça as ligas e participe dos processos seletivos." },
  { to: "/editais", icon: FileText, title: "Editais e Comunicados", text: "Avisos oficiais, editais e prazos importantes." },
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
      <section className="relative overflow-hidden bg-navy text-navy-foreground">
        <Container className="relative grid min-h-[510px] items-center gap-12 py-16 md:grid-cols-[1.2fr_.8fr] md:py-20 lg:min-h-[570px]">
          <div className="fade-up relative z-10 max-w-3xl">
            <p className="mb-7 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.28em] text-navy-foreground/65">
              <span className="h-px w-10 bg-navy-foreground/55" /> AFYA UNIGRANRIO <span className="text-navy-foreground/35">/</span> Duque de Caxias
            </p>
            <h1 className="max-w-3xl font-serif text-5xl font-medium leading-[.98] tracking-tight sm:text-6xl lg:text-7xl">
              Um espaço de <span className="text-[#D8E0EF]">representação,</span> encontro e construção acadêmica.
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-navy-foreground/75 md:text-lg">
              Portal do Centro Acadêmico de Odontologia. Serviços, oportunidades e informações para acompanhar a vida universitária.
            </p>
            <a href="#servicos" className="mt-9 inline-flex items-center gap-4 border-b border-navy-foreground/55 pb-3 text-sm font-semibold tracking-wide transition-colors hover:border-navy-foreground">
              Conheça nossos serviços <ArrowRight className="size-4" />
            </a>
          </div>
          <div className="relative mx-auto flex w-full max-w-[360px] items-center justify-center md:justify-end">
            <div className="absolute -left-8 top-1/2 hidden h-px w-20 bg-navy-foreground/30 md:block" />
            <div className="relative flex aspect-[4/5] w-full max-w-[300px] flex-col items-center justify-between border border-navy-foreground/25 px-7 py-8 sm:px-10">
              <span className="self-start text-[10px] uppercase tracking-[.24em] text-navy-foreground/55">Centro Acadêmico</span>
              <div className="w-[72%] bg-[#FAF2E8] p-3">
                <Brasao className="w-full" />
              </div>
              <div className="self-end text-right">
                <p className="font-serif text-3xl leading-none">Odontologia</p>
                <p className="mt-2 text-[10px] uppercase tracking-[.22em] text-navy-foreground/55">AFYA · UNIGRANRIO</p>
              </div>
            </div>
            <span className="absolute -bottom-7 right-0 hidden font-serif text-7xl text-navy-foreground/[.07] lg:block">CA</span>
          </div>
        </Container>
      </section>

      <section id="servicos" className="scroll-mt-24 py-16 md:py-24">
        <Container>
          <div className="mb-10 grid gap-5 border-b border-border pb-7 md:grid-cols-[1fr_auto] md:items-end">
            <SectionTitle eyebrow="Portal do estudante" title="A vida acadêmica, em um só lugar." />
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">Acesse os serviços do Centro Acadêmico e encontre, com clareza, o que precisa para participar e aproveitar a universidade.</p>
          </div>
          <div className="grid gap-x-12 lg:grid-cols-[1.15fr_.85fr]">
            <div className="border-t-2 border-navy">
              {SERVICES.slice(0, 3).map((s, i) => (
                <Link key={s.to} to={s.to} className="group grid grid-cols-[42px_1fr_24px] items-start gap-4 border-b border-border py-7 transition-colors hover:bg-[#F2EADF] sm:grid-cols-[54px_1fr_28px] sm:gap-5 sm:px-3">
                  <span className="pt-1 font-serif text-xl text-slate-blue/70">0{i + 1}</span>
                  <span>
                    <span className="flex items-center gap-3">
                      <s.icon className="size-4 text-primary" />
                      <span className="font-serif text-2xl font-semibold text-navy sm:text-3xl">{s.title}</span>
                    </span>
                    <span className="mt-2 block max-w-md text-sm leading-6 text-muted-foreground">{s.text}</span>
                  </span>
                  <ArrowRight className="mt-2 size-5 text-primary transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
            <div className="mt-8 flex flex-col border-t border-border lg:mt-0">
              <p className="pb-5 pt-1 text-[11px] font-semibold uppercase tracking-[.22em] text-slate-blue">Mais do Centro Acadêmico</p>
              {SERVICES.slice(3).map((s, i) => (
                <Link key={s.to} to={s.to} className="group flex items-center justify-between gap-4 border-b border-border py-5 transition-colors hover:pl-2">
                  <span className="flex items-center gap-4">
                    <s.icon className="size-4 shrink-0 text-slate-blue" />
                    <span>
                      <span className="block font-semibold text-navy">{s.title}</span>
                      <span className="mt-1 block text-xs leading-5 text-muted-foreground">{s.text}</span>
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
              <div className="mt-auto bg-[#E9EDF4] px-6 py-5">
                <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-blue">Participação estudantil</p>
                <p className="mt-2 font-serif text-xl leading-snug text-navy">A universidade também se constrói com a sua voz.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {(openEvents.length > 0 || (leagues.data ?? []).length > 0) && (
        <section className="border-y border-border bg-[#E9EDF4] py-10">
          <Container>
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-slate-blue">Oportunidades em andamento</p>
                <h2 className="mt-1 font-serif text-3xl text-navy">Inscrições abertas</h2>
              </div>
              <ul className="grid flex-1 gap-x-8 gap-y-2 md:ml-12 md:grid-cols-2">
                {openEvents.map((e) => (
                  <li key={e.id}>
                    <Link to="/eventos/$id" params={{ id: e.id }} className="group flex items-center justify-between gap-3 border-b border-navy/15 py-3 text-sm font-medium text-navy hover:text-primary">
                      <span className="min-w-0 truncate">{e.title}</span><ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
                {(leagues.data ?? []).map((l) => (
                  <li key={l.id}>
                    <Link to="/ligas/$id" params={{ id: l.id }} className="group flex items-center justify-between gap-3 border-b border-navy/15 py-3 text-sm font-medium text-navy hover:text-primary">
                      <span className="min-w-0 truncate">{l.name}</span><ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      )}

      <section className="py-16 md:py-24">
        <Container>
          <div className="flex items-end justify-between gap-4 border-b border-border pb-6">
            <SectionTitle eyebrow="Agenda acadêmica" title="Próximos eventos" />
            <Link to="/eventos" className="shrink-0 text-sm font-semibold text-primary hover:underline">Ver agenda <ArrowRight className="ml-1 inline size-4" /></Link>
          </div>
          <div className="mt-8">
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

      <section className="bg-[#F1EADF] py-16 md:py-20">
        <Container>
          <div className="flex items-end justify-between gap-4 border-b border-navy/15 pb-6">
            <SectionTitle eyebrow="Atualizações oficiais" title="Notícias e comunicados" />
            <Link to="/editais" className="shrink-0 text-sm font-semibold text-primary hover:underline">Todos os comunicados <ArrowRight className="ml-1 inline size-4" /></Link>
          </div>
          <div className="mt-8">
            {(posts.data ?? []).length === 0 ? (
              <EmptyState title="Nenhum comunicado publicado" text="Os comunicados oficiais da diretoria aparecerão aqui." />
            ) : (
              <div className="grid gap-0 divide-y divide-navy/15 md:grid-cols-3 md:divide-x md:divide-y-0">
                {(posts.data ?? []).map((p) => <PostItem key={p.id} p={p} />)}
              </div>
            )}
          </div>
        </Container>
      </section>
    </PublicPage>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-slate-blue">{eyebrow}</p>
      <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight text-navy md:text-4xl">{title}</h2>
    </div>
  );
}
