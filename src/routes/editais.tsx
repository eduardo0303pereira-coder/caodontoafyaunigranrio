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
      <PageHeader eyebrow="Transparência" title="Editais e Comunicados" description="Publicações oficiais da diretoria, organizadas por categoria e data." />
      <Container className="py-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Pesquisar publicações" placeholder="Pesquisar publicações…" defaultValue={q ?? ""} className="h-11 pl-9"
            onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[undefined, ...POST_CATEGORIES].map((c) => (
            <button key={c ?? "all"} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, cat: c }) })}
              className={`rounded-full border px-3.5 py-1.5 text-sm ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40"}`}>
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
