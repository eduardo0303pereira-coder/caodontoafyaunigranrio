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
      <section aria-label="Diretoria acadêmica ELO" className="relative overflow-hidden bg-[#35191F]">
        <img
          src={heroFoto.url}
          alt="Diretoria Acadêmica ELO de Odontologia reunida. Conectar, representar e transformar."
          fetchPriority="high"
          className="mx-auto block h-auto max-h-[680px] w-full object-contain object-center"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#35191F]/20 to-transparent pointer-events-none" />
      </section>

      <section className="relative overflow-hidden bg-[#FAF2E8]">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-9 sm:px-8 md:grid-cols-[1.25fr_.75fr] md:items-end md:gap-12 md:px-10 md:py-14">
          <div>
            <p className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.23em] text-[#7A3B46]">
              <span className="h-px w-8 bg-[#7A3B46]" /> Diretório acadêmico · AFYA UNIGRANRIO
            </p>
            <h1 className="mt-4 max-w-3xl font-serif text-[2.25rem] font-medium leading-[1.06] tracking-[-.035em] text-[#1D2643] sm:text-5xl lg:text-[3.65rem]">
              A vida acadêmica se transforma quando caminhamos juntos.
            </h1>
          </div>
          <div className="md:pb-1">
            <p className="max-w-md text-sm leading-7 text-[#59647B]">
              Somos a representação estudantil da Odontologia AFYA UNIGRANRIO. Um espaço para conectar pessoas, fortalecer iniciativas e tornar a jornada universitária mais participativa.
            </p>
            <a href="#servicos" className="mt-5 inline-flex items-center gap-3 border-b border-[#7A3B46] pb-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#6D303C] transition-colors hover:text-[#1D2643]">
              Conheça o portal <ArrowRight className="size-4" />
            </a>
          </div>
        </div>
        <div className="h-1 w-full bg-[#7A3B46]" />
      </section>

      <section id="servicos" className="scroll-mt-20 bg-white py-12 sm:py-16">
        <Container>
          <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#7A3B46]">Acesso direto</p>
              <h2 className="mt-2 max-w-xl font-serif text-3xl font-medium leading-tight tracking-tight text-[#1D2643] sm:text-4xl">O que você precisa para viver o curso.</h2>
            </div>
            <p className="max-w-sm text-xs leading-6 text-[#667085]">Serviços, oportunidades e informações do Centro Acadêmico em um só lugar.</p>
          </div>

          <div className="grid gap-3 md:grid-cols-12">
            {SERVICES.slice(0, 3).map((s, i) => (
              <Link
                key={s.to}
                to={s.to}
                className={`group relative flex min-h-[190px] flex-col justify-between overflow-hidden p-5 transition-transform hover:-translate-y-1 sm:min-h-[210px] sm:p-6 ${i === 0 ? "bg-[#1D2643] text-white md:col-span-5" : i === 1 ? "bg-[#E9EDF4] text-[#1D2643] md:col-span-4" : "bg-[#F3E7E4] text-[#512832] md:col-span-3"}`}
              >
                <div className="flex items-start justify-between">
                  <span className={`grid size-11 place-items-center ${i === 0 ? "bg-white/10 text-white" : i === 1 ? "bg-[#31487A] text-white" : "bg-[#7A3B46] text-white"}`}>
                    <s.icon className="size-5" />
                  </span>
                  <span className={`font-serif text-2xl ${i === 0 ? "text-white/35" : "opacity-40"}`}>{s.number}</span>
                </div>
                <div className="mt-8">
                  <h3 className="font-serif text-[1.45rem] font-medium leading-tight">{s.title}</h3>
                  <p className={`mt-2 text-xs leading-5 ${i === 0 ? "text-white/70" : "opacity-70"}`}>{s.text}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.15em]">
                    Acessar <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-3 grid border-y border-[#1D2643]/15 sm:grid-cols-3 sm:divide-x sm:divide-[#1D2643]/15">
            {SERVICES.slice(3).map((s) => (
              <Link key={s.to} to={s.to} className="group flex items-center gap-4 border-b border-[#1D2643]/15 py-5 sm:border-b-0 sm:px-5 sm:first:pl-0 sm:last:pr-0">
                <span className="font-serif text-sm text-[#9AA5B8]">{s.number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-lg font-medium text-[#1D2643]">{s.title}</span>
                  <span className="mt-1 block text-[11px] leading-5 text-[#667085]">{s.text}</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-[#7A3B46] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            ))}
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
