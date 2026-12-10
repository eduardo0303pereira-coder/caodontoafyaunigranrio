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
        <Container className="grid items-center gap-10 py-16 md:grid-cols-[1.4fr_1fr] md:py-24">
          <div className="fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-navy-foreground/60">AFYA UNIGRANRIO · Duque de Caxias</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.05] md:text-6xl">Centro Acadêmico de Odontologia</h1>
            <p className="mt-5 max-w-lg text-lg text-navy-foreground/80">O seu centro acadêmico, mais perto de você.</p>
            <a href="#servicos" className="mt-8 inline-flex h-12 items-center gap-2 rounded-md bg-navy-foreground px-6 text-sm font-semibold text-navy transition-opacity hover:opacity-90">
              Explorar serviços <ArrowRight className="size-4" />
            </a>
          </div>
          <div className="mx-auto hidden w-full max-w-xs md:block">
            <div className="rounded-full bg-navy-foreground p-3">
              <Brasao className="w-full" />
            </div>
          </div>
        </Container>
      </section>

      <section id="servicos" className="scroll-mt-24 py-16">
        <Container>
          <SectionTitle eyebrow="Acesso rápido" title="Serviços do Centro Acadêmico" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <Link key={s.to} to={s.to} className="group rounded-lg border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                <span className="grid size-11 place-items-center rounded-md bg-accent text-primary">
                  <s.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-2xl font-semibold text-navy">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Acessar <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {(openEvents.length > 0 || (leagues.data ?? []).length > 0) && (
        <section className="border-y border-border bg-card py-12">
          <Container>
            <SectionTitle eyebrow="Não perca" title="Inscrições abertas" />
            <ul className="mt-6 grid gap-3 md:grid-cols-2">
              {openEvents.map((e) => (
                <li key={e.id}>
                  <Link to="/eventos/$id" params={{ id: e.id }} className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-4 py-3 hover:border-primary/40">
                    <span className="min-w-0 truncate font-medium text-navy">{e.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">Evento</span>
                  </Link>
                </li>
              ))}
              {(leagues.data ?? []).map((l) => (
                <li key={l.id}>
                  <Link to="/ligas/$id" params={{ id: l.id }} className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-4 py-3 hover:border-primary/40">
                    <span className="min-w-0 truncate font-medium text-navy">{l.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">Processo seletivo</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section className="py-16">
        <Container>
          <div className="flex items-end justify-between gap-4">
            <SectionTitle eyebrow="Agenda" title="Próximos eventos" />
            <Link to="/eventos" className="shrink-0 text-sm font-medium text-primary hover:underline">Ver todos</Link>
          </div>
          <div className="mt-8">
            {(events.data ?? []).length === 0 ? (
              <EmptyState title="Nenhum evento agendado" text="Os próximos eventos aparecerão aqui assim que forem publicados pela diretoria." />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {(events.data ?? []).map((e) => <EventCard key={e.id} e={e} />)}
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="pb-4">
        <Container>
          <div className="flex items-end justify-between gap-4">
            <SectionTitle eyebrow="Fique por dentro" title="Notícias e comunicados" />
            <Link to="/editais" className="shrink-0 text-sm font-medium text-primary hover:underline">Ver todos</Link>
          </div>
          <div className="mt-8">
            {(posts.data ?? []).length === 0 ? (
              <EmptyState title="Nenhum comunicado publicado" text="Os comunicados oficiais da diretoria aparecerão aqui." />
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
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
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-blue">{eyebrow}</p>
      <h2 className="mt-1 text-3xl font-semibold text-navy md:text-4xl">{title}</h2>
    </div>
  );
}
