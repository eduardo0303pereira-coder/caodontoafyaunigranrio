import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PublicPage, PageHeader, Container, EmptyState, Loading } from "@/components/site/PublicPage";
import { PostItem } from "@/components/site/PostItem";
import { supabase } from "@/lib/portal";
import { seo } from "@/lib/seo";
import { POST_CATEGORIES } from "@/lib/content-keys";



export const Route = createFileRoute("/editais")({
  validateSearch: z.object({ q: z.string().optional(), cat: z.string().optional() }),
  head: () => seo("Editais e Comunicados", "Editais de seleção, comunicados oficiais, avisos e oportunidades do Centro Acadêmico."),
  component: Page,
});

function Page() {
  const { q, cat } = Route.useSearch();
  const navigate = Route.useNavigate();
  const data = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("posts").select("*").eq("published", true).order("published_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const term = (q ?? "").toLowerCase();
  const list = (data.data ?? []).filter((p) => (!cat || p.category === cat) && (!term || `${p.title} ${p.body ?? ""}`.toLowerCase().includes(term)));
  return (
    <PublicPage>
      <section aria-label="Editais e Comunicados" className="w-full bg-white p-0">
        <div className="grid w-full overflow-hidden bg-[#1D2643] text-white md:grid-cols-[.88fr_1.12fr]">
          <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">TRANSPARÊNCIA · INFORMAÇÃO OFICIAL</p>
            <h1 className="mt-3 max-w-[520px] text-[2.35rem] font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-5xl lg:text-[3.9rem]">Editais e Comunicados</h1>
            <p className="mt-4 max-w-md text-xs leading-6 text-white/70 sm:text-sm">Publicações oficiais da diretoria, organizadas por categoria e data.</p>
          </div>
          <div className="relative flex min-h-[150px] items-center justify-center overflow-hidden bg-[#31487A] px-6 py-8 text-center sm:min-h-[190px]"><div className="absolute -right-12 -top-16 size-56 rounded-full border border-white/10"></div><div className="absolute -bottom-20 -left-10 size-48 rounded-full border border-white/10"></div><div className="relative"><p className="text-[10px] font-bold uppercase tracking-[.28em] text-white/55">CENTRO ACADÊMICO</p><p className="mt-2 text-5xl font-extrabold tracking-[-.08em] text-white sm:text-6xl">ELO</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-[.2em] text-white/65">Odontologia · AFYA UNIGRANRIO</p></div></div>
        </div>
      </section>

      <Container className="bg-[#F7F5F0] py-8 sm:py-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Pesquisar publicações" placeholder="Pesquisar publicações…" defaultValue={q ?? ""} className="h-11 rounded-md border-[#1D2643]/15 bg-white pl-9"
            onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[undefined, ...POST_CATEGORIES].map((c) => (
            <button key={c ?? "all"} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, cat: c }) })}
              className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold ${cat === c ? "border-[#1D2643] bg-[#1D2643] text-white" : "border-[#1D2643]/15 bg-white text-[#31487A] hover:border-[#43557E]/50"}`}>
              {c ?? "Todas"}
            </button>
          ))}
        </div>
        <div className="mt-8 space-y-4">
          {data.isLoading ? <Loading /> : list.length === 0 ? <EmptyState title="Nenhuma publicação encontrada" /> : list.map((p) => <PostItem key={p.id} p={p} full />)}
        </div>
      </Container>
    </PublicPage>
  );
}
