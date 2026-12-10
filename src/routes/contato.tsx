import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, Instagram, MapPin, Clock } from "lucide-react";
import { PublicPage, PageHeader, Container, EmptyState } from "@/components/site/PublicPage";
import { useSiteContent } from "@/lib/use-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contato")({
  head: () => seo("Contato", "Fale com o Centro Acadêmico de Odontologia da AFYA UNIGRANRIO – Duque de Caxias."),
  component: Page,
});

function Page() {
  const c = useSiteContent();
  const v = (k: string) => (c.data?.[k] ?? "").trim();
  const items = [
    { icon: Mail, label: "E-mail", value: v("contact_email"), href: v("contact_email") ? `mailto:${v("contact_email")}` : undefined },
    { icon: Phone, label: "Telefone / WhatsApp", value: v("contact_phone"), href: v("contact_phone") ? `https://wa.me/${v("contact_phone").replace(/\D/g, "")}` : undefined },
    { icon: Instagram, label: "Instagram", value: v("contact_instagram") ? `@${v("contact_instagram")}` : "", href: v("contact_instagram") ? `https://instagram.com/${v("contact_instagram")}` : undefined },
    { icon: MapPin, label: "Endereço", value: v("contact_address") },
    { icon: Clock, label: "Atendimento", value: v("contact_hours") },
  ].filter((i) => i.value);
  return (
    <PublicPage>
      <PageHeader eyebrow="Fale conosco" title="Contato" description="Canais oficiais de atendimento do Centro Acadêmico." />
      <Container className="py-10">
        {items.length === 0 && !c.isLoading ? <EmptyState title="Canais de contato em breve" text="A diretoria publicará aqui os canais oficiais." /> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((i) => {
              const inner = (
                <>
                  <span className="grid size-11 place-items-center rounded-md bg-accent text-primary"><i.icon className="size-5" /></span>
                  <p className="mt-4 text-sm text-muted-foreground">{i.label}</p>
                  <p className="mt-0.5 whitespace-pre-line break-words font-semibold text-navy">{i.value}</p>
                </>
              );
              return i.href ? (
                <a key={i.label} href={i.href} target="_blank" rel="noreferrer" className="rounded-lg border border-border bg-card p-6 hover:border-primary/40">{inner}</a>
              ) : <div key={i.label} className="rounded-lg border border-border bg-card p-6">{inner}</div>;
            })}
          </div>
        )}
      </Container>
    </PublicPage>
  );
}
