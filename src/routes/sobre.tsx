import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PublicPage, PageHeader, Container, EmptyState } from "@/components/site/PublicPage";
import { useSiteContent } from "@/lib/use-content";
import { ABOUT_KEYS } from "@/lib/content-keys";
import { supabase } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/sobre")({
  head: () => seo("Sobre o Centro Acadêmico", "História, missão, valores e diretoria do Centro Acadêmico de Odontologia da AFYA UNIGRANRIO."),
  component: Page,
});

function Page() {
  const c = useSiteContent();
  const board = useQuery({
    queryKey: ["board"],
    queryFn: async () => {
      const { data, error } = await supabase.from("board_members").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });
  const sections = ABOUT_KEYS.filter((k) => (c.data?.[k.key] ?? "").trim());
  return (
    <PublicPage>
      <PageHeader eyebrow="Institucional" title="Sobre o Centro Acadêmico" description="Representação estudantil do curso de Odontologia da AFYA UNIGRANRIO – Duque de Caxias." />
      <Container className="py-10">
        {sections.length === 0 && !c.isLoading && <EmptyState title="Conteúdo em preparação" text="A diretoria publicará aqui a história, missão e valores do Centro Acadêmico." />}
        <div className="grid gap-6 md:grid-cols-2">
          {sections.map((s) => (
            <section key={s.key} className={`rounded-lg border border-border bg-card p-6 ${s.key === "about_history" ? "md:col-span-2" : ""}`}>
              <h2 className="text-2xl font-semibold text-navy">{s.label}</h2>
              <p className="mt-2 whitespace-pre-line text-muted-foreground">{c.data?.[s.key]}</p>
            </section>
          ))}
        </div>
        <section className="mt-14">
          <h2 className="text-3xl font-semibold text-navy">Diretoria</h2>
          <div className="mt-6">
            {(board.data ?? []).length === 0 ? <EmptyState title="Composição da diretoria em breve" /> : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {(board.data ?? []).map((m) => (
                  <div key={m.id} className="rounded-lg border border-border bg-card p-4 text-center">
                    {m.photo_url ? <img src={m.photo_url} alt={m.name} loading="lazy" className="mx-auto size-24 rounded-full object-cover" /> : <span className="mx-auto block size-24 rounded-full bg-accent" />}
                    <p className="mt-3 font-semibold text-navy">{m.name}</p>
                    <p className="text-sm text-muted-foreground">{m.position}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </Container>
    </PublicPage>
  );
}
