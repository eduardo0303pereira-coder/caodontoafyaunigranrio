import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, FileText } from "lucide-react";
import { PublicPage, Container, Loading, EmptyState, StatusPill } from "@/components/site/PublicPage";
import { SignupForm } from "@/components/site/SignupForm";
import { supabase } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/ligas/$id")({
  head: () => seo("Liga Acadêmica", "Informações e processo seletivo da liga acadêmica."),
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  const q = useQuery({
    queryKey: ["league", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("leagues").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const l = q.data;
  return (
    <PublicPage>
      <Container className="bg-[#F7F5F0] py-8">
        <Link to="/ligas" className="inline-flex items-center gap-1 text-sm text-primary hover:underline"><ArrowLeft className="size-4" /> Ligas Acadêmicas</Link>
        {q.isLoading ? <Loading /> : !l ? <div className="mt-6"><EmptyState title="Liga não encontrada" /></div> : (
          <div className="mt-6 grid gap-8 rounded-md border border-[#1D2643]/10 bg-white p-4 sm:p-6 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <div className="flex items-center gap-5">
                {l.logo_url ? <div className="relative size-20 shrink-0 overflow-hidden rounded-full border border-border bg-white"><img src={l.logo_url} alt="" className="absolute inset-0 h-full w-full rounded-full object-cover" style={{transform:`translate(${(50-(l.logo_position_x??50))*2*(l.logo_zoom??100)/100}%, ${(50-(l.logo_position_y??50))*2*(l.logo_zoom??100)/100}%) scale(${(l.logo_zoom??100)/100})`,transformOrigin:"center"}} /></div> : <span className="grid size-20 place-items-center rounded-full bg-accent font-serif text-2xl text-primary">{l.name.slice(0, 2)}</span>}
                <div>
                  <h1 className="text-3xl font-bold tracking-[-.04em] text-[#1D2643] sm:text-4xl">{l.name}</h1>
                  {l.area && <p className="text-muted-foreground">{l.area}</p>}
                </div>
              </div>
              {[["Sobre a liga", l.description], ["Objetivos", l.objectives], ["Integrantes e responsáveis", l.members], ["Processo seletivo", l.selection_info]].map(([t, v]) =>
                v ? <section key={t} className="mt-8"><h2 className="text-[22px] font-semibold tracking-[-.04em] text-[#1D2643]">{t}</h2><p className="mt-2 whitespace-pre-line text-muted-foreground">{v}</p></section> : null,
              )}
              {l.edital_url && <a href={l.edital_url} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 font-medium text-primary hover:underline"><FileText className="size-4" /> Ver edital</a>}
            </div>
            <aside className="h-fit rounded-md border border-[#1D2643]/10 bg-[#F7F5F0] p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-2xl font-semibold text-navy">Inscrição</h2>
                <StatusPill tone={l.registrations_open ? "ok" : "off"}>{l.registrations_open ? "Abertas" : "Fechadas"}</StatusPill>
              </div>
              {l.vacancies && <p className="mt-1 text-sm text-muted-foreground">{l.vacancies} vagas</p>}
              <div className="mt-4">
                {l.registrations_open ? (
                  <SignupForm
                    submitLabel="Enviar inscrição"
                    extras={[{ name: "semester", label: "Período" }, { name: "motivation", label: "Por que deseja participar?", type: "textarea" }]}
                    onSubmit={async (v) => {
                      const { error } = await supabase.from("league_applications").insert({ league_id: l.id, name: v.name, email: v.email, registration: v.registration, phone: v.phone || null, semester: v["semester"] || null, motivation: v["motivation"] || null });
                      if (error) throw error;
                    }}
                    success={() => <p className="font-semibold">Inscrição recebida! Acompanhe os comunicados da liga.</p>}
                  />
                ) : <p className="text-sm text-muted-foreground">Não há processo seletivo aberto no momento.</p>}
              </div>
            </aside>
          </div>
        )}
      </Container>
    </PublicPage>
  );
}
