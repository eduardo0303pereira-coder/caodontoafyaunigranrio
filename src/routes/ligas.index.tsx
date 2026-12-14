import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Instagram } from "lucide-react";
import { PublicPage, PageHeader, Container, Loading } from "@/components/site/PublicPage";
import { supabase } from "@/lib/portal";
import { seo } from "@/lib/seo";


export const Route = createFileRoute("/ligas/")({
  head: () => seo("Ligas Acadêmicas", "Conheça as ligas acadêmicas de Odontologia da AFYA UNIGRANRIO."),
  component: Page,
});

const DIRECTORY = [
  { acronym: "LIOPED", name: "Liga Acadêmica de Odontopediatria", instagram: "lioped.unigranriodc" },
  { acronym: "LIOG", name: "Liga Acadêmica de Odontogeriatria", instagram: "liog.unigranrio" },
  { acronym: "LAIMP", name: "Liga Acadêmica de Implantodontia", instagram: "laimp.unigranrio" },
  { acronym: "LEROD", name: "Liga Acadêmica de Estomatologia", instagram: "lerod.unigranrio" },
  { acronym: "LADOR", name: "Liga Acadêmica de Dor Orofacial", instagram: "lador.unigranrio_oficial" },
  { acronym: "LIASBC", name: "Liga Acadêmica de Saúde Bucal Coletiva", instagram: "liasbc" },
  { acronym: "LAATO", name: "Liga Acadêmica de Anestesiologia", instagram: "laatounigranrio" },
  { acronym: "LAHOF", name: "Liga Acadêmica de Harmonização Orofacial", instagram: "lahof.unigranrio" },
  { acronym: "LIACO", name: "Liga Acadêmica de Cirurgia Oral", instagram: "liacounigranio" },
  { acronym: "LAORTO", name: "Liga Acadêmica de Ortodontia", instagram: "laortounigrario" },
];

function Page() {
  const q = useQuery({
    queryKey: ["leagues"],
    queryFn: async () => {
      const { data, error } = await supabase.from("leagues").select("*").eq("published", true).order("name");
      if (error) throw error;
      return data;
    },
  });

  return (
    <PublicPage>
      <section aria-label="Ligas Acadêmicas" className="w-full bg-white p-0">
        <div className="grid w-full overflow-hidden bg-[#1D2643] text-white md:grid-cols-1">
          <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">ENSINO · PESQUISA · EXTENSÃO</p>
            <h1 className="mt-3 max-w-[520px] text-[2.35rem] font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-5xl lg:text-[3.9rem]">Ligas Acadêmicas</h1>
            <p className="mt-4 max-w-md text-xs leading-6 text-white/70 sm:text-sm">Conheça as ligas de Odontologia da AFYA UNIGRANRIO, suas áreas de atuação e atividades.</p>
          </div>
          
        </div>
      </section>

      <Container className="bg-[#F7F5F0] py-8 sm:py-10">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#1D2643]/15 pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#43557E]">Nossa comunidade</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#1D2643]">Conheça as ligas</h2>
          </div>
          <span className="text-xs text-[#667085]">10 ligas</span>
        </div>
        {q.isLoading ? <Loading /> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(q.data && q.data.length > 0 ? q.data : DIRECTORY).map((item: any) => {
              const acronym = item.acronym ?? item.area ?? item.name.split(" ").map((w:string)=>w[0]).join("").slice(0,5).toUpperCase();
              const instagram = item.instagram;
              return (
                <article key={item.id ?? acronym} className="flex min-h-[112px] items-center gap-3 rounded-md border border-[#1D2643]/10 bg-white p-3.5 transition-colors hover:border-[#43557E]/40">
                  {item.logo_url ? <div className="relative size-[62px] shrink-0 overflow-hidden rounded-full bg-white"><img src={item.logo_url} alt={`Logotipo ${item.name}`} loading="lazy" className="absolute inset-0 h-full w-full rounded-full object-cover" style={{transform:`translate(${(50-(item.logo_position_x??50))*2*(item.logo_zoom??100)/100}%, ${(50-(item.logo_position_y??50))*2*(item.logo_zoom??100)/100}%) scale(${(item.logo_zoom??100)/100})`,transformOrigin:"center"}} /></div> : <div className="grid size-[62px] shrink-0 place-items-center rounded-full border border-[#1D2643]/15 bg-[#F7F5F0] text-center text-[11px] font-bold tracking-wide text-[#31487A]">{acronym}</div>}
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#667085]">{item.area ?? acronym}</p>
                    <h3 className="mt-1 text-sm font-semibold leading-snug text-[#1D2643]">{item.name}</h3>
                    {item.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#667085]">{item.description}</p>}
                    {item.edital_url && <a href={item.edital_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#31487A] hover:underline">Acessar edital <ArrowUpRight className="size-3" /></a>}
                    {instagram && <a href={`https://www.instagram.com/${instagram}/`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#31487A] hover:underline"><Instagram className="size-3.5" /> @{instagram} <ArrowUpRight className="size-3" /></a>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <p className="mt-6 text-[11px] leading-5 text-[#667085]">Os logotipos oficiais serão adicionados conforme forem disponibilizados em boa resolução.</p>
      </Container>
    </PublicPage>
  );
}
