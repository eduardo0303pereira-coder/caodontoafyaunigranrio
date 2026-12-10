import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState, type FormEvent } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PublicPage, PageHeader, Container, EmptyState, StatusPill } from "@/components/site/PublicPage";
import { SignupForm } from "@/components/site/SignupForm";
import { supabase, fmtDate, fmtTime, fmtDateTime, errorMessage, type Row } from "@/lib/portal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/agendamentos")({
  head: () => seo("Agendamentos", "Agende atendimentos com o Centro Acadêmico de Odontologia da AFYA UNIGRANRIO."),
  component: Page,
});

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

function Page() {
  return (
    <PublicPage>
      <PageHeader eyebrow="Serviços" title="Agendamentos" description="Consulte os horários disponibilizados pela diretoria e solicite seu agendamento. Você recebe um código para acompanhar ou cancelar a solicitação." />
      <Container className="py-10">
        <Tabs defaultValue="agendar">
          <TabsList>
            <TabsTrigger value="agendar">Agendar</TabsTrigger>
            <TabsTrigger value="meus">Meus agendamentos</TabsTrigger>
          </TabsList>
          <TabsContent value="agendar" className="mt-6"><Booker /></TabsContent>
          <TabsContent value="meus" className="mt-6"><MyBookings /></TabsContent>
        </Tabs>
      </Container>
    </PublicPage>
  );
}

function Booker() {
  const qc = useQueryClient();
  const slots = useQuery({
    queryKey: ["public-slots"],
    queryFn: async () => {
      const { data, error } = await supabase.from("availability_slots").select("*").gte("starts_at", new Date().toISOString()).order("starts_at");
      if (error) throw error;
      return data;
    },
  });
  const byDay = useMemo(() => {
    const m = new Map<string, Row<"availability_slots">[]>();
    for (const s of slots.data ?? []) {
      const k = dayKey(new Date(s.starts_at));
      m.set(k, [...(m.get(k) ?? []), s]);
    }
    return m;
  }, [slots.data]);
  const [day, setDay] = useState<Date | undefined>(undefined);
  const [slot, setSlot] = useState<Row<"availability_slots"> | null>(null);
  const daySlots = day ? (byDay.get(dayKey(day)) ?? []) : [];
  const availableDays = [...byDay.entries()].filter(([, l]) => l.some((s) => !s.blocked && s.booked_count < s.capacity)).map(([k]) => new Date(`${k}T12:00:00`));

  if (!slots.isLoading && (slots.data ?? []).length === 0)
    return <EmptyState title="Nenhum horário disponível no momento" text="A diretoria ainda não publicou horários. Volte em breve." />;

  return (
    <div className="grid gap-8 lg:grid-cols-[auto_1fr]">
      <div className="rounded-lg border border-border bg-card p-3">
        <Calendar
          mode="single"
          selected={day}
          onSelect={(d) => { setDay(d); setSlot(null); }}
          modifiers={{ available: availableDays }}
          modifiersClassNames={{ available: "font-bold text-primary underline underline-offset-4" }}
          disabled={(d) => !byDay.has(dayKey(d))}
        />
        <p className="px-3 pb-2 text-xs text-muted-foreground">Dias sublinhados possuem horários livres.</p>
      </div>
      <div>
        {!day ? (
          <EmptyState title="Selecione uma data" text="Escolha um dia destacado no calendário para ver os horários." />
        ) : (
          <>
            <h2 className="text-2xl font-semibold text-navy">{fmtDate(day.toISOString())}</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {daySlots.map((s) => {
                const full = s.blocked || s.booked_count >= s.capacity;
                return (
                  <button
                    key={s.id}
                    disabled={full}
                    onClick={() => setSlot(s)}
                    className={`rounded-md border p-4 text-left transition-colors ${slot?.id === s.id ? "border-primary bg-accent" : "border-border bg-card hover:border-primary/40"} disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-navy">{fmtTime(s.starts_at)} – {fmtTime(s.ends_at)}</span>
                      {s.blocked ? <StatusPill tone="off">Bloqueado</StatusPill> : full ? <StatusPill tone="off">Ocupado</StatusPill> : <StatusPill tone="ok">Disponível</StatusPill>}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{s.service}</p>
                  </button>
                );
              })}
            </div>
            {slot && (
              <div className="mt-6 rounded-lg border border-border bg-card p-5">
                <h3 className="text-xl font-semibold text-navy">Solicitar: {slot.service}</h3>
                <p className="mb-4 text-sm text-muted-foreground">{fmtDateTime(slot.starts_at)}</p>
                <SignupForm
                  key={slot.id}
                  submitLabel="Solicitar agendamento"
                  extras={[{ name: "purpose", label: "Finalidade", type: "textarea" }]}
                  onSubmit={async (v) => {
                    const { data, error } = await supabase.rpc("submit_booking", {
                      _slot_id: slot.id, _name: v.name, _email: v.email, _registration: v.registration, _phone: v.phone, _purpose: v["purpose"] ?? "",
                    });
                    if (error) throw error;
                    void qc.invalidateQueries({ queryKey: ["public-slots"] });
                    return data;
                  }}
                  success={(code) => (
                    <>
                      <p className="font-semibold">Solicitação enviada! Aguarde a confirmação da diretoria.</p>
                      <p className="mt-1">Seu código: <strong className="font-mono text-base">{String(code ?? "")}</strong>. Guarde-o para acompanhar ou cancelar em “Meus agendamentos”.</p>
                    </>
                  )}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

type Mine = { code: string; service: string; starts_at: string; ends_at: string; status: string; created_at: string };

function MyBookings() {
  const [creds, setCreds] = useState<{ email: string; registration: string } | null>(null);
  const [list, setList] = useState<Mine[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function load(c: { email: string; registration: string }) {
    const { data, error } = await supabase.rpc("my_bookings", { _email: c.email, _registration: c.registration });
    if (error) return setErr(errorMessage(error));
    setErr(null);
    setList(data);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const c = { email: String(fd.get("email") ?? ""), registration: String(fd.get("registration") ?? "") };
    setCreds(c);
    await load(c);
  }
  async function cancel(code: string) {
    if (!creds || !confirm("Cancelar este agendamento?")) return;
    const { error } = await supabase.rpc("cancel_booking", { _code: code, _email: creds.email });
    if (error) return setErr(errorMessage(error));
    await load(creds);
  }
  const tone = (s: string) => (s === "confirmado" ? "ok" : s === "pendente" ? "warn" : "off") as "ok" | "warn" | "off";

  return (
    <div className="max-w-3xl">
      <form onSubmit={submit} className="grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="grid gap-1.5"><Label htmlFor="q-email">E-mail</Label><Input id="q-email" name="email" type="email" required className="h-11" /></div>
        <div className="grid gap-1.5"><Label htmlFor="q-reg">Matrícula</Label><Input id="q-reg" name="registration" required className="h-11" /></div>
        <Button type="submit" className="h-11">Consultar</Button>
      </form>
      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
      {list && (
        <div className="mt-6 space-y-3">
          {list.length === 0 && <EmptyState title="Nenhum agendamento encontrado" />}
          {list.map((b) => (
            <div key={b.code} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-border bg-card p-4">
              <div className="min-w-0">
                <p className="font-semibold text-navy">{b.service}</p>
                <p className="text-sm text-muted-foreground">{fmtDateTime(b.starts_at)} · código <span className="font-mono">{b.code}</span></p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusPill tone={tone(b.status)}>{b.status}</StatusPill>
                {(b.status === "pendente" || b.status === "confirmado") && new Date(b.starts_at) > new Date() && (
                  <Button size="sm" variant="outline" onClick={() => cancel(b.code)}>Cancelar</Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
