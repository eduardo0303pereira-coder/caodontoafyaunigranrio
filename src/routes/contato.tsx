import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, Instagram, MapPin, Clock, ArrowUpRight } from "lucide-react";
import { PublicPage, Container } from "@/components/site/PublicPage";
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
    { icon: Mail, label: "E-mail", value: v("contact_email") || "caodontodc@gmail.com", href: `mailto:${v("contact_email") || "caodontodc@gmail.com"}` },
    { icon: Phone, label: "Telefone / WhatsApp", value: v("contact_phone"), href: v("contact_phone") ? `https://wa.me/${v("contact_phone").replace(/\D/g, "")}` : undefined },
    { icon: Instagram, label: "Instagram", value: v("contact_instagram") ? `@${v("contact_instagram")}` : "@caodontodc", href: "https://www.instagram.com/caodontodc/" },
    { icon: MapPin, label: "Endereço", value: v("contact_address") },
    { icon: Clock, label: "Atendimento", value: v("contact_hours") },
  ].filter((i) => i.value);
  return (
    <PublicPage>
      <section className="w-full bg-[#1D2643] text-white">
        <Container className="px-6 py-8 sm:px-10 sm:py-10 lg:px-14">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">ELO · AFYA UNIGRANRIO</p>
          <h1 className="mt-3 text-[2.35rem] font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-4xl lg:text-5xl">Estamos por aqui.</h1>
          <p className="mt-3 max-w-xl text-xs leading-5 text-white/70 sm:text-sm">Entre em contato com o Centro Acadêmico de Odontologia. Estes são nossos canais oficiais de comunicação.</p>
        </Container>
      </section>
      <section className="bg-[#F7F5F0] py-7 sm:py-10">
        <Container>
          <div className="mb-5">
            <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#43557E]">Canais oficiais</p>
            <h2 className="mt-1 text-2xl font-bold tracking-[-.04em] text-[#1D2643] sm:text-3xl">Fale com o ELO</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((i) => {
              const inner = (
                <div className="flex min-h-[104px] items-center gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-sm bg-[#F0F2F6] text-[#43557E]"><i.icon className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#667085]">{i.label}</p>
                    <p className="mt-1 break-words text-sm font-semibold text-[#1D2643]">{i.value}</p>
                  </div>
                  {i.href && <ArrowUpRight className="size-4 shrink-0 text-[#667085]" />}
                </div>
              );
              return i.href ? (
                <a key={i.label} href={i.href} target={i.label === "E-mail" ? undefined : "_blank"} rel="noreferrer" className="group border border-[#1D2643]/10 bg-white px-4 py-2 transition-colors hover:border-[#43557E]/40 hover:shadow-sm sm:px-5">{inner}</a>
              ) : <div key={i.label} className="border border-[#1D2643]/10 bg-white px-4 py-2 sm:px-5">{inner}</div>;
            })}
          </div>
          <div className="mt-6 border-t border-[#1D2643]/15 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#667085]">Centro Acadêmico de Odontologia · AFYA UNIGRANRIO</p>
          </div>
        </Container>
      </section>
    </PublicPage>
  );}
