import { useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage } from "@/lib/portal";

export type Extra = { name: string; label: string; type?: "text" | "textarea" | "number" | "select" | "date" | "time" | "counter"; required?: boolean; min?: number; max?: number; defaultValue?: string; options?: { value: string; label: string }[] };
export type SignupValues = { name: string; email: string; registration: string; phone: string } & Record<string, string>;

/** Shared identification form used by every public submission. */
export function SignupForm({
  submitLabel,
  extras = [],
  onSubmit,
  success,
  disabled,
}: {
  submitLabel: string;
  extras?: Extra[];
  onSubmit: (v: SignupValues) => Promise<string | void>;
  success: (info: string | void) => ReactNode;
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ info: string | void } | null>(null);
  const [extraValues, setExtraValues] = useState<Record<string, string>>({});

  async function handle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v: Record<string, string> = {};
    fd.forEach((val, k) => (v[k] = String(val).trim()));
    setBusy(true);
    setErr(null);
    try {
      const info = await onSubmit(v as SignupValues);
      setDone({ info });
    } catch (x) {
      setErr(errorMessage(x));
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <div className="rounded-lg border border-success/30 bg-success/10 p-5" role="status">
        <CheckCircle2 className="size-6 text-success" />
        <div className="mt-2 text-sm">{success(done.info)}</div>
      </div>
    );

  return (
    <form onSubmit={handle} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome completo" name="name" required />
        <Field label="E-mail" name="email" type="email" required />
        <Field label="Matrícula" name="registration" required />
        <Field label="Telefone" name="phone" type="tel" />
      </div>
      {extras.map((x) =>
        x.type === "counter" ? (
          <div key={x.name} className="grid gap-1.5">
            <Label htmlFor={x.name}>{x.label}{x.required && <span className="text-destructive"> *</span>}</Label>
            <div className="flex h-12 w-fit items-center overflow-hidden rounded-xl border border-input bg-background">
              <Button type="button" variant="ghost" className="h-full w-12 rounded-none text-xl" aria-label="Diminuir quantidade" disabled={Number(extraValues[x.name] ?? 0) <= (x.min ?? 0)} onClick={() => setExtraValues(current => ({...current,[x.name]:String(Math.max(x.min ?? 0, Number(current[x.name] ?? 0)-1))}))}>−</Button>
              <output id={x.name} className="min-w-14 px-2 text-center text-lg font-semibold tabular-nums">{extraValues[x.name] ?? String(x.min ?? 0)}</output>
              <Button type="button" variant="ghost" className="h-full w-12 rounded-none text-xl" aria-label="Aumentar quantidade" disabled={Number(extraValues[x.name] ?? 0) >= (x.max ?? 200)} onClick={() => setExtraValues(current => ({...current,[x.name]:String(Math.min(x.max ?? 200, Number(current[x.name] ?? 0)+1))}))}>+</Button>
            </div>
            <input type="hidden" name={x.name} value={extraValues[x.name] ?? String(x.min ?? 0)} />
            <p className="text-xs text-muted-foreground">De {x.min ?? 0} até {x.max ?? 200} pessoas.</p>
          </div>
        ) : x.type === "select" ? (
          <div key={x.name} className="grid gap-1.5">
            <Label htmlFor={x.name}>{x.label}{x.required && <span className="text-destructive"> *</span>}</Label>
            <Select name={x.name} required={x.required ?? false} onValueChange={(value) => setExtraValues((current) => ({ ...current, [x.name]: value }))}>
              <SelectTrigger id={x.name} className="h-11"><SelectValue placeholder="Selecione uma opção" /></SelectTrigger>
              <SelectContent>{(x.options ?? []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <input type="hidden" name={x.name} value={extraValues[x.name] ?? ""} />
          </div>
        ) : x.type === "textarea" ? (
          <div key={x.name} className="grid gap-1.5">
            <Label htmlFor={x.name}>{x.label}</Label>
            <Textarea id={x.name} name={x.name} required={x.required} rows={3} />
          </div>
        ) : (
          <Field key={x.name} label={x.label} name={x.name} type={x.type ?? "text"} required={x.required} min={x.min} max={x.max} defaultValue={x.defaultValue} />
        ),
      )}
      {err && <p className="text-sm text-destructive" role="alert">{err}</p>}
      <Button type="submit" disabled={busy || disabled} className="h-11 sm:w-fit">
        {busy ? "Enviando…" : submitLabel}
      </Button>
    </form>
  );
}

function Field({ label, name, type = "text", required, min, max, defaultValue }: { label: string; name: string; type?: string; required?: boolean | undefined; min?: number | undefined; max?: number | undefined; defaultValue?: string | undefined }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      <Input id={name} name={name} type={type} required={required} min={min} max={max} defaultValue={defaultValue} className="h-11" />
    </div>
  );
}
