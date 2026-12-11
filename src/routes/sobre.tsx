import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PublicPage, Container } from "@/components/site/PublicPage";
import { supabase } from "@/lib/portal";
import { seo } from "@/lib/seo";
import foto0753 from "@/assets/diretoria-0753.jpeg.asset.json";
import foto0754 from "@/assets/diretoria-0754.jpeg.asset.json";
import foto0756 from "@/assets/diretoria-0756.jpeg.asset.json";
import foto0757 from "@/assets/diretoria-0757.jpeg.asset.json";
import foto0758 from "@/assets/diretoria-0758.jpeg.asset.json";
import foto0759 from "@/assets/diretoria-0759.jpeg.asset.json";
import foto0760 from "@/assets/diretoria-0760.jpeg.asset.json";
import foto0761 from "@/assets/diretoria-0761.jpeg.asset.json";
import foto0762 from "@/assets/diretoria-0762.jpeg.asset.json";
import foto0763 from "@/assets/diretoria-0763.jpeg.asset.json";
import heroFoto from "@/assets/elo-diretoria-capa.jpeg.asset.json";
import { ArrowDown, ArrowUpRight, BookOpen, Handshake, Users } from "lucide-react";

export const Route = createFileRoute("/sobre")({
  head: () => seo("Sobre o Centro Acadêmico", "Conheça o Centro Acadêmico de Odontologia da AFYA UNIGRANRIO e sua diretoria."),
  component: Page,
});

const team = [
  { name: "Thaynna Leite", role: "Presidente", photo: foto0753.url },
  { name: "Eduardo Pereira", role: "Vice-presidente", photo: foto0754.url },
  { name: "Júlia Galvão", role: "Secretária", photo: foto0756.url },
  { name: "Nathaly Galvão", role: "Secretária", photo: foto0757.url },
  { name: "Barbara Simões", role: "Tesoureira", photo: foto0758.url },
  { name: "Kauã Assis", role: "Tesoureiro", photo: foto0759.url },
  { name: "Renan Diego", role: "Relações Públicas", photo: foto0760.url },
  { name: "Maria Clara", role: "Relações Socioculturais", photo: foto0761.url },
  { name: "Lorrayne Mamprim", role: "Relações Empresa-Escola", photo: foto0762.url },
  { name: "Giovanna Gigot", role: "Representante Discente no Colegiado", photo: foto0763.url },
];

function Page() {
  const board = useQuery({
    queryKey: ["board"],
    queryFn: async () => {
      const { data, error } = await supabase.from("board_members").select("name, photo_url");
      if (error) throw error;
      return data ?? [];
    },
  });
  const photos = new Map((board.data ?? []).map((m) => [m.name.trim().toLocaleLowerCase("pt-BR"), m.photo_url]));
  return (
    <PublicPage>
      <section aria-label="Apresentação do Centro Acadêmico ELO" className="w-full bg-white p-0">
        <div className="grid w-full overflow-hidden bg-[#1D2643] text-white md:grid-cols-[.88fr_1.12fr]">
          <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">ELO · AFYA UNIGRANRIO</p>
            <h1 className="mt-3 max-w-[520px] text-[2.35rem] font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-5xl lg:text-[3.9rem]">Conheça quem representa você.</h1>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[.16em] text-white/65">Centro Acadêmico de Odontologia · Duque de Caxias</p>
            <a href="#diretoria" className="mt-7 inline-flex w-fit items-center gap-2 border-b border-white/40 pb-2 text-[10px] font-bold uppercase tracking-[.14em] text-white hover:border-white">Nossa diretoria <ArrowDown className="size-3.5" /></a>
          </div>
          <div className="relative bg-[#101522]">
            <img src={heroFoto.url} alt="Diretoria Acadêmica ELO de Odontologia reunida" fetchPriority="high" className="block h-auto w-full object-contain" />
          </div>
        </div>
      </section>

      <section className="bg-[#F7F5F0] py-9 sm:py-12">
        <Container>
          <div className="grid gap-10 md:grid-cols-[.7fr_1.3fr] md:gap-20">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.22em] text-[#43557E]">Sobre nós</p>
              <h2 className="mt-2 max-w-sm text-2xl font-bold tracking-[-.04em] text-[#1D2643] sm:text-3xl">Um espaço de voz e participação estudantil.</h2>
            </div>
            <div className="max-w-2xl">
              <p className="text-base leading-8 text-[#43506B]">O Centro Acadêmico de Odontologia da AFYA UNIGRANRIO é uma representação dos estudantes do curso. O ELO reúne uma diretoria dedicada à representação discente e à aproximação entre os estudantes e a vida acadêmica.</p>
              <p className="mt-5 text-base leading-8 text-[#43506B]">Este espaço apresenta a composição da diretoria e facilita o acesso às iniciativas, informações e canais de contato do Centro Acadêmico.</p>
            </div>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            <div className="border-t-2 border-[#31487A] bg-white p-6">
              <Users className="size-6 text-[#31487A]" />
              <h3 className="mt-5 text-lg font-semibold text-[#1D2643]">Representação</h3>
              <p className="mt-2 text-sm leading-6 text-[#5C6475]">Dar espaço à participação e às demandas dos estudantes.</p>
            </div>
            <div className="border-t-2 border-[#31487A] bg-white p-6">
              <Handshake className="size-6 text-[#31487A]" />
              <h3 className="mt-5 text-lg font-semibold text-[#1D2643]">Conexão</h3>
              <p className="mt-2 text-sm leading-6 text-[#5C6475]">Aproximar a comunidade acadêmica e fortalecer o diálogo.</p>
            </div>
            <div className="border-t-2 border-[#31487A] bg-white p-6">
              <BookOpen className="size-6 text-[#31487A]" />
              <h3 className="mt-5 text-lg font-semibold text-[#1D2643]">Vida acadêmica</h3>
              <p className="mt-2 text-sm leading-6 text-[#5C6475]">Compartilhar iniciativas, oportunidades e informações do curso.</p>
            </div>
          </div>
        </Container>
      </section>

      <section id="diretoria" className="bg-white py-8 sm:py-10">
        <Container>
          <div className="flex flex-col justify-between gap-5 border-b border-[#E7E2DA] pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.22em] text-[#43557E]">Quem faz acontecer</p>
              <h2 className="mt-3 text-[26px] font-semibold leading-[1.12] tracking-[-.045em] text-[#1D2643] sm:text-3xl">Nossa diretoria</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#697184]">Conheça os integrantes e suas funções na gestão do ELO.</p>
            </div>
            <span className="text-xs font-semibold uppercase tracking-[.16em] text-[#7B8190]">10 integrantes</span>
          </div>
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-6">
            {team.map((member, index) => {
              const photo = photos.get(member.name.toLocaleLowerCase("pt-BR")) ?? member.photo;
              return (
                <article key={member.name} className="group min-w-0">
                  <div className="aspect-[4/5] overflow-hidden bg-[#F1EEE8]">
                    {photo ? <img src={photo} alt={member.name} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" /> : (
                      <div className="flex h-full w-full items-center justify-center bg-[#E9E5DE] text-3xl font-semibold tracking-tight text-[#31487A]">{member.name.split(" ").map((part) => part[0]).slice(0,2).join("")}</div>
                    )}
                  </div>
                  <p className="mt-4 text-base font-semibold leading-snug text-[#1D2643]">{member.name}</p>
                  <p className="mt-1 min-h-10 text-[11px] font-semibold uppercase leading-5 tracking-[.12em] text-[#68738B]">{member.role}</p>
                </article>
              );
            })}
          </div>
          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#E7E2DA] pt-7 sm:flex-row sm:items-center">
            <p className="max-w-lg text-sm leading-6 text-[#697184]">Quer falar com o Centro Acadêmico? Estamos disponíveis pelos nossos canais oficiais.</p>
            <a href="/contato" className="inline-flex items-center gap-2 text-sm font-bold text-[#31487A] hover:text-[#1D2643]">Entre em contato <ArrowUpRight className="size-4" /></a>
          </div>
        </Container>
      </section>
    </PublicPage>
  );
}
