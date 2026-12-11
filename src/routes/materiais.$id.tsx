import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { PublicPage, Container, Loading, EmptyState, StatusPill } from "@/components/site/PublicPage";
import { SignupForm } from "@/components/site/SignupForm";
import { supabase, materialStatus } from "@/lib/portal";
import { seo } from "@/lib/seo";
import heroFoto from "@/assets/elo-diretoria-capa.jpeg.asset.json";


export const Route = createFileRoute("/materiais/$id")({
  head: () => seo("Material", "Detalhes e solicitação de empréstimo de material."),
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const m = useQuery({
    queryKey: ["material", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("materials").select("*, material_categories(name)").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  return (
    <PublicPage>
      <Container className="bg-[#F7F5F0] py-8">
        <Link to="/materiais" className="inline-flex items-center gap-1 text-sm text-primary hover:underline"><ArrowLeft className="size-4" /> Banco de Materiais</Link>
        {m.isLoading ? <Loading /> : !m.data ? <div className="mt-6"><EmptyState title="Material não encontrado" /></div> : (
          <div className="mt-6 grid gap-8 rounded-md border border-[#1D2643]/10 bg-white p-4 sm:p-6 md:grid-cols-2">
            <div className="aspect-square overflow-hidden rounded-lg border border-border bg-accent">
              {m.data.photo_url ? <img src={m.data.photo_url} alt={m.data.name} className="size-full object-cover" /> : <div className="grid size-full place-items-center text-muted-foreground">Sem foto</div>}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{m.data.material_categories?.name ?? "Sem categoria"}</p>
              <h1 className="mt-1 text-3xl font-bold tracking-[-.04em] text-[#1D2643] sm:text-4xl">{m.data.name}</h1>
              <div className="mt-3 flex items-center gap-3">
                <StatusPill tone={materialStatus(m.data) === "disponível" ? "ok" : "off"}>{materialStatus(m.data)}</StatusPill>
                <span className="text-sm text-muted-foreground">{m.data.quantity_available} de {m.data.quantity_total} disponíveis</span>
              </div>
              {m.data.description && <p className="mt-5 whitespace-pre-line text-muted-foreground">{m.data.description}</p>}
              {m.data.conditions && (
                <div className="mt-5 rounded-md border border-border bg-card p-4">
                  <p className="text-sm font-semibold text-navy">Condições de empréstimo</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{m.data.conditions}</p>
                </div>
              )}
              <div className="mt-8">
                <h2 className="text-[26px] font-semibold tracking-[-.04em] text-[#1D2643]">Solicitar empréstimo</h2>
                {materialStatus(m.data) !== "disponível" ? (
                  <p className="mt-2 text-sm text-muted-foreground">Este material não está disponível para solicitação no momento.</p>
                ) : (
                  <div className="mt-4">
                    <SignupForm
                      submitLabel="Enviar solicitação"
                      extras={[
                        { name: "quantity", label: `Quantidade (máx. ${m.data.quantity_available})`, type: "number", required: true, min: 1, max: m.data.quantity_available },
                        { name: "notes", label: "Observações", type: "textarea" },
                      ]}
                      onSubmit={async (v) => {
                        const { error } = await supabase.from("loans").insert({
                          material_id: id, name: v.name, email: v.email.toLowerCase(), registration: v.registration,
                          phone: v.phone || null, notes: v["notes"] || null, quantity: Number(v["quantity"] ?? 1),
                        });
                        if (error) throw error;
                        void qc.invalidateQueries({ queryKey: ["material", id] });
                      }}
                      success={() => <p className="font-semibold">Solicitação enviada! A diretoria entrará em contato para combinar a retirada.</p>}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Container>
    </PublicPage>
  );
}
