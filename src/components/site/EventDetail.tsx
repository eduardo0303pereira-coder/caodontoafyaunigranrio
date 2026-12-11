import { useQueryClient } from "@tanstack/react-query";
import { CalendarDays, MapPin, Users, Clock, Award } from "lucide-react";
import { Container, StatusPill } from "./PublicPage";
import { SignupForm } from "./SignupForm";
import { supabase, fmtDateTime, fmtTime, asList, registrationState, type Row } from "@/lib/portal";

export function EventDetail({ e, queryKey }: { e: Row<"events">; queryKey: unknown[] }) {
  const qc = useQueryClient();
  const st = registrationState(e);
  const schedule = asList(e.schedule);
  const speakers = asList(e.speakers);
  const sponsors = asList(e.sponsors);
  const gallery = asList(e.gallery);
  const remaining = e.capacity !== null ? Math.max(e.capacity - e.registered_count, 0) : null;

  return (
    <>
      <section className="w-full bg-white p-0">
        <div className="grid w-full overflow-hidden bg-[#1D2643] text-white md:grid-cols-[.88fr_1.12fr]">
          <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
            {e.edition && <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B9C7E0]">{e.edition}</p>}
            <h1 className="mt-3 max-w-[520px] text-[2.2rem] font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-5xl">{e.title}</h1>
            {e.speaker && <p className="mt-3 text-sm text-white/75">{e.speaker}</p>}
            <div className="mt-5 flex flex-col gap-2 text-xs text-white/75">
              {e.starts_at && <span className="flex items-center gap-2"><CalendarDays className="size-4" /> {fmtDateTime(e.starts_at)}{e.ends_at ? ` – ${fmtTime(e.ends_at)}` : ""}</span>}
              {e.location && <span className="flex items-center gap-2"><MapPin className="size-4" /> {e.location}</span>}
              {remaining !== null && <span className="flex items-center gap-2"><Users className="size-4" /> {remaining} vagas restantes</span>}
              {e.registration_deadline && <span className="flex items-center gap-2"><Clock className="size-4" /> Inscrições até {fmtDateTime(e.registration_deadline)}</span>}
            </div>
          </div>
          <div className="relative bg-[#101522]">
            {e.cover_url ? <img src={e.cover_url} alt={`Imagem de capa de ${e.title}`} fetchPriority="high" className="block h-auto max-h-[440px] w-full object-cover" /> : <div className="relative flex min-h-[150px] items-center justify-center overflow-hidden bg-[#31487A] px-6 py-8 text-center sm:min-h-[190px]"><div className="absolute -right-12 -top-16 size-56 rounded-full border border-white/10"></div><div className="absolute -bottom-20 -left-10 size-48 rounded-full border border-white/10"></div><div className="relative"><p className="text-[10px] font-bold uppercase tracking-[.28em] text-white/55">CENTRO ACADÊMICO</p><p className="mt-2 text-5xl font-extrabold tracking-[-.08em] text-white sm:text-6xl">ELO</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-[.2em] text-white/65">Odontologia · AFYA UNIGRANRIO</p></div></div>}
          </div>
        </div>
      </section>
      <Container className="grid gap-8 bg-[#F7F5F0] py-8 sm:py-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-10">
          {e.description && (
            <section><h2 className="text-[26px] font-semibold leading-[1.12] tracking-[-.045em] text-[#1D2643] sm:text-3xl">Apresentação</h2><p className="mt-3 whitespace-pre-line text-muted-foreground">{e.description}</p></section>
          )}
          {schedule.length > 0 && (
            <section>
              <h2 className="text-3xl font-semibold text-navy">Programação</h2>
              <ol className="mt-4 divide-y divide-border rounded-md border border-[#1D2643]/10 bg-white">
                {schedule.map((s, i) => (
                  <li key={i} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 p-4">
                    <span className="font-semibold text-primary">{s.time}</span>
                    <div className="min-w-0"><p className="font-medium text-navy">{s.title}</p>{s.subtitle && <p className="text-sm text-muted-foreground">{s.subtitle}</p>}</div>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {speakers.length > 0 && (
            <section>
              <h2 className="text-3xl font-semibold text-navy">Palestrantes</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {speakers.map((s, i) => (
                  <div key={i} className="flex items-center gap-4 rounded-lg border border-border bg-card p-4">
                    {s.image ? <img src={s.image} alt="" loading="lazy" className="size-14 shrink-0 rounded-full object-cover" /> : <span className="size-14 shrink-0 rounded-full bg-accent" />}
                    <div className="min-w-0"><p className="font-semibold text-navy">{s.title}</p>{s.subtitle && <p className="text-sm text-muted-foreground">{s.subtitle}</p>}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {sponsors.length > 0 && (
            <section>
              <h2 className="text-3xl font-semibold text-navy">Patrocinadores e apoiadores</h2>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {sponsors.map((s, i) => (
                  <div key={i} className="grid aspect-[3/2] place-items-center rounded-lg border border-border bg-card p-3 text-center text-sm font-medium text-navy">
                    {s.image ? <img src={s.image} alt={s.title ?? ""} loading="lazy" className="max-h-full object-contain" /> : s.title}
                  </div>
                ))}
              </div>
            </section>
          )}
          {gallery.length > 0 && (
            <section>
              <h2 className="text-3xl font-semibold text-navy">Galeria</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {gallery.map((g, i) => g.image && <img key={i} src={g.image} alt={g.title ?? ""} loading="lazy" className="aspect-square w-full rounded-md object-cover" />)}
              </div>
            </section>
          )}
          {e.certificate_info && (
            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="flex items-center gap-2 font-sans text-base font-semibold text-navy"><Award className="size-5 text-primary" /> Certificados</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{e.certificate_info}</p>
            </section>
          )}
        </div>
        <aside className="h-fit rounded-lg border border-border bg-card p-5 lg:sticky lg:top-32">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-2xl font-semibold text-navy">Inscrição</h2>
            <StatusPill tone={st.open ? "ok" : "off"}>{st.label}</StatusPill>
          </div>
          <div className="mt-4">
            {st.open ? (
              <SignupForm
                submitLabel="Confirmar inscrição"
                onSubmit={async (v) => {
                  const { error } = await supabase.from("event_registrations").insert({ event_id: e.id, name: v.name, email: v.email, registration: v.registration, phone: v.phone || null });
                  if (error) throw error;
                  void qc.invalidateQueries({ queryKey });
                }}
                success={() => <p className="font-semibold">Inscrição confirmada! Até lá.</p>}
              />
            ) : (
              <p className="text-sm text-muted-foreground">As inscrições para este evento não estão disponíveis.</p>
            )}
          </div>
        </aside>
      </Container>
    </>
  );
}
