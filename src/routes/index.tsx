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
  { to: "/agendamentos", icon: CalendarClock, title: "Agendamentos", text: "Reserve um horário com o Centro Acadêmico.", number: "01" },
  { to: "/materiais", icon: Package, title: "Banco de Materiais", text: "Consulte e solicite materiais para empréstimo.", number: "02" },
  { to: "/odonto-day", icon: Sparkles, title: "Odonto Day", text: "Programação, palestrantes e inscrições do evento.", number: "03" },
  { to: "/eventos", icon: Mic, title: "Palestras e Eventos", text: "Atividades acadêmicas com inscrição on-line.", number: "04" },
  { to: "/ligas", icon: Users, title: "Ligas Acadêmicas", text: "Conheça as ligas e participe dos processos seletivos.", number: "05" },
  { to: "/editais", icon: FileText, title: "Editais e Comunicados", text: "Avisos oficiais, editais e prazos importantes.", number: "06" },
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
      <section aria-label="Diretoria acadêmica ELO" className="bg-[#35191F]">
        <img
          src={heroFoto.url}
          alt="Diretoria Acadêmica ELO de Odontologia reunida. Conectar, representar e transformar."
          fetchPriority="high"
          className="mx-auto block h-auto max-h-[680px] w-full object-contain object-center"
        />
      </section>

      <section className="py-12 md:py-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_.9fr] lg:items-center">
            <div className="max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[.24em] text-[#43557E]">Diretório acadêmico · AFYA UNIGRANRIO</p>
              <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.02] tracking-tight text-[#1D2643] sm:text-5xl lg:text-[3.6rem]">A vida acadêmica acontece quando estamos juntos.</h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-[#59647B] sm:text-base">Um espaço de conexão, representação e participação para os estudantes de Odontologia. Encontre serviços, acompanhe oportunidades e fique por dentro do que movimenta nosso curso.</p>
              <a href="#servicos" className="mt-7 inline-flex items-center gap-3 border-b border-[#31487A] pb-2 text-xs font-bold uppercase tracking-[.14em] text-[#31487A] hover:text-[#1D2643]">Explore o portal <ArrowRight className="size-4" /></a>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {SERVICES.slice(0, 3).map((s) => (
                <Link key={s.to} to={s.to} className="group flex items-center gap-4 bg-[#E9EDF4] px-4 py-4 transition-colors hover:bg-[#DDE4EF] sm:items-start lg:px-5">
                  <span className="grid size-11 shrink-0 place-items-center bg-[#31487A] text-white"><s.icon className="size-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-lg font-semibold text-[#1D2643]">{s.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-[#59647B]">{s.text}</span>
                  </span>
                  <ArrowUpRight className="mt-1 size-4 shrink-0 text-[#43557E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section id="servicos" className="scroll-mt-24 bg-[#EEF0F4] py-10 md:py-14">
        <Container>
          <div className="mb-7 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <SectionTitle eyebrow="Acesso rápido" title="Tudo o que você precisa, em um só lugar." />
            <p className="max-w-md text-xs leading-6 text-[#59647B]">Serviços e informações do Centro Acadêmico reunidos para facilitar sua rotina universitária.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <Link key={s.to} to={s.to} className="group flex min-h-[150px] flex-col justify-between bg-white p-5 transition-shadow hover:shadow-[0_8px_24px_rgba(29,38,67,.09)] sm:p-6">
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center bg-[#E9EDF4] text-[#31487A]"><s.icon className="size-5" /></span>
                  <span className="font-serif text-lg text-[#9AA5B8]">{s.number}</span>
                </div>
                <div className="mt-6 flex items-end justify-between gap-3">
                  <span>
                    <span className="block font-serif text-xl font-semibold text-[#1D2643]">{s.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-[#667085]">{s.text}</span>
                  </span>
                  <ArrowUpRight className="mb-1 size-4 shrink-0 text-[#31487A] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {(openEvents.length > 0 || (leagues.data ?? []).length > 0) && (
        <section className="py-10 md:py-12">
          <Container>
            <div className="grid gap-6 bg-[#43557E] px-6 py-7 text-white md:grid-cols-[.7fr_1.3fr] md:items-center md:px-9">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-white/65">Participe</p>
                <h2 className="mt-2 font-serif text-3xl leading-tight">Inscrições abertas</h2>
                <p className="mt-2 text-xs leading-5 text-white/75">Oportunidades para fazer parte da vida acadêmica.</p>
              </div>
              <ul className="grid gap-x-8 md:grid-cols-2">
                {openEvents.map((e) => (
                  <li key={e.id}>
                    <Link to="/eventos/$id" params={{ id: e.id }} className="group flex items-center justify-between gap-3 border-b border-white/25 py-3 text-sm font-medium hover:text-white/75">
                      <span className="min-w-0 truncate">{e.title}</span><ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
                {(leagues.data ?? []).map((l) => (
                  <li key={l.id}>
                    <Link to="/ligas/$id" params={{ id: l.id }} className="group flex items-center justify-between gap-3 border-b border-white/25 py-3 text-sm font-medium hover:text-white/75">
                      <span className="min-w-0 truncate">{l.name}</span><ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      )}

      <section className="py-12 md:py-16">
        <Container>
          <div className="flex items-end justify-between gap-4 border-b border-[#1D2643]/15 pb-5">
            <SectionTitle eyebrow="Agenda acadêmica" title="Próximos eventos" />
            <Link to="/eventos" className="shrink-0 text-xs font-bold uppercase tracking-wider text-[#31487A] hover:underline">Ver agenda <ArrowRight className="ml-1 inline size-4" /></Link>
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

      <section className="bg-[#FAF2E8] py-12 md:py-16">
        <Container>
          <div className="flex items-end justify-between gap-4 border-b border-[#1D2643]/15 pb-5">
            <SectionTitle eyebrow="Informação oficial" title="Notícias e comunicados" />
            <Link to="/editais" className="shrink-0 text-xs font-bold uppercase tracking-wider text-[#31487A] hover:underline">Todos os comunicados <ArrowRight className="ml-1 inline size-4" /></Link>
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

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#43557E]">{eyebrow}</p>
      <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#1D2643] md:text-4xl">{title}</h2>
    </div>
  );
}
