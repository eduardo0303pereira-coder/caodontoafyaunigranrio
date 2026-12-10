import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase, uploadMedia, logAction, errorMessage, asList, type ListItem } from "@/lib/portal";

type Rec = Record<string, unknown>;
export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "datetime" | "date" | "bool" | "image" | "file" | "select" | "list";
  required?: boolean;
  options?: { value: string; label: string }[];
  listFields?: (keyof ListItem)[];
  help?: string;
};
export type ColumnDef = { label: string; render: (r: Rec) => ReactNode };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

function toLocalInput(v: unknown): string {
  if (!v) return "";
  const d = new Date(String(v));
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

/** Generic list + create/edit/delete for a staff-managed table. */
export function ResourceManager({
  table, title, fields, columns, filter, defaults, orderBy, ascending = false, select = "*", newLabel = "Novo", extraActions,
}: {
  table: string;
  title: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  filter?: Rec;
  defaults?: Rec;
  orderBy: string;
  ascending?: boolean;
  select?: string;
  newLabel?: string;
  extraActions?: (r: Rec) => ReactNode;
}) {
  const qc = useQueryClient();
  const key = ["admin", table, filter ?? {}];
  const q = useQuery({
    queryKey: key,
    queryFn: async () => {
      let query = db.from(table).select(select);
      for (const [k, v] of Object.entries(filter ?? {})) query = query.eq(k, v);
      const { data, error } = await query.order(orderBy, { ascending });
      if (error) throw error;
      return data as Rec[];
    },
  });
  const [editing, setEditing] = useState<Rec | null>(null);

  async function remove(r: Rec) {
    if (!confirm("Excluir este registro? Esta ação não pode ser desfeita.")) return undefined;
    const { error } = await db.from(table).delete().eq("id", r["id"]);
    if (error) return toast.error(errorMessage(error));
    await logAction("excluiu", table, String(r["title"] ?? r["name"] ?? r["service"] ?? r["id"]));
    toast.success("Excluído");
    void qc.invalidateQueries({ queryKey: ["admin"] });
    return undefined;
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif text-2xl font-semibold text-navy">{title}</h2>
        <Button onClick={() => setEditing({ ...(defaults ?? {}), ...(filter ?? {}) })}><Plus className="size-4" /> {newLabel}</Button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>{columns.map((c) => <th key={c.label} className="px-4 py-3 font-medium">{c.label}</th>)}<th className="px-4 py-3" /></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {q.isLoading && <tr><td className="px-4 py-6 text-muted-foreground" colSpan={columns.length + 1}>Carregando…</td></tr>}
            {q.data?.length === 0 && <tr><td className="px-4 py-6 text-muted-foreground" colSpan={columns.length + 1}>Nenhum registro ainda.</td></tr>}
            {q.data?.map((r) => (
              <tr key={String(r["id"])} className="align-top">
                {columns.map((c) => <td key={c.label} className="px-4 py-3">{c.render(r)}</td>)}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {extraActions?.(r)}
                  <Button size="icon" variant="ghost" aria-label="Editar" onClick={() => setEditing(r)}><Pencil className="size-4" /></Button>
                  <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => remove(r)}><Trash2 className="size-4 text-destructive" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>{editing?.["id"] ? "Editar" : newLabel}</DialogTitle></DialogHeader>
          {editing && (
            <RecordForm
              table={table}
              fields={fields}
              initial={editing}
              onDone={() => { setEditing(null); void qc.invalidateQueries({ queryKey: ["admin"] }); }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RecordForm({ table, fields, initial, onDone }: { table: string; fields: FieldDef[]; initial: Rec; onDone: () => void }) {
  const [v, setV] = useState<Rec>(initial);
  const [busy, setBusy] = useState(false);
  const set = (k: string, val: unknown) => setV((p) => ({ ...p, [k]: val }));

  async function save() {
    for (const f of fields) if (f.required && (v[f.name] === undefined || v[f.name] === null || v[f.name] === "")) return toast.error(`Preencha: ${f.label}`);
    const payload: Rec = {};
    for (const f of fields) {
      let val = v[f.name];
      if (val === "" || val === undefined) val = f.type === "bool" ? false : f.type === "list" ? [] : null;
      if (f.type === "number" && val !== null) val = Number(val);
      payload[f.name] = val;
    }
    for (const [k, val] of Object.entries(initial)) if (!(k in payload) && !["id", "created_at"].includes(k) && typeof val !== "object") payload[k] = val;
    setBusy(true);
    const id = initial["id"];
    const res = id ? await db.from(table).update(payload).eq("id", id) : await db.from(table).insert(payload);
    setBusy(false);
    if (res.error) return toast.error(errorMessage(res.error));
    await logAction(id ? "editou" : "criou", table, String(payload["title"] ?? payload["name"] ?? payload["service"] ?? ""));
    toast.success("Salvo");
    onDone();
    return undefined;
  }

  return (
    <div className="grid gap-4">
      {fields.map((f) => (
        <div key={f.name} className="grid gap-1.5">
          {f.type !== "bool" && <Label htmlFor={`f-${f.name}`}>{f.label}{f.required && <span className="text-destructive"> *</span>}</Label>}
          <FieldInput f={f} value={v[f.name]} onChange={(val) => set(f.name, val)} />
          {f.help && <p className="text-xs text-muted-foreground">{f.help}</p>}
        </div>
      ))}
      <div className="flex justify-end gap-2 pt-2">
        <Button onClick={save} disabled={busy}>{busy ? "Salvando…" : "Salvar"}</Button>
      </div>
    </div>
  );
}

function FieldInput({ f, value, onChange }: { f: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const id = `f-${f.name}`;
  const str = value === null || value === undefined ? "" : String(value);
  switch (f.type) {
    case "textarea": return <Textarea id={id} rows={5} value={str} onChange={(e) => onChange(e.target.value)} />;
    case "number": return <Input id={id} type="number" value={str} onChange={(e) => onChange(e.target.value)} />;
    case "date": return <Input id={id} type="date" value={str.slice(0, 10)} onChange={(e) => onChange(e.target.value)} />;
    case "datetime": return <Input id={id} type="datetime-local" value={toLocalInput(value)} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)} />;
    case "bool": return <label className="flex items-center gap-3 text-sm font-medium"><Switch checked={!!value} onCheckedChange={onChange} />{f.label}</label>;
    case "select": return (
      <select id={id} value={str} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
        <option value="">—</option>
        {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
    case "image":
    case "file": return <UploadInput id={id} accept={f.type === "image" ? "image/*" : "application/pdf,image/*"} value={str} onChange={onChange} image={f.type === "image"} />;
    case "list": return <ListEditor value={asList(value)} fields={f.listFields ?? ["title", "subtitle"]} onChange={onChange} />;
    default: return <Input id={id} value={str} onChange={(e) => onChange(e.target.value)} />;
  }
}

export function UploadInput({ id, accept, value, onChange, image }: { id?: string; accept: string; value: string; onChange: (v: string | null) => void; image?: boolean }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {value && (image ? <img src={value} alt="" className="size-16 rounded-md border border-border object-cover" /> : <a href={value} target="_blank" rel="noreferrer" className="text-sm text-primary underline">Arquivo atual</a>)}
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input px-3 py-2 text-sm hover:bg-muted">
        <Upload className="size-4" /> {busy ? "Enviando…" : value ? "Trocar" : "Enviar arquivo"}
        <input id={id} type="file" accept={accept} className="sr-only" disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            try { onChange(await uploadMedia(file, image ? "images" : "docs")); } catch (x) { toast.error(errorMessage(x)); }
            setBusy(false);
          }} />
      </label>
      {value && <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Remover</Button>}
    </div>
  );
}

const LIST_LABELS: Record<keyof ListItem, string> = { title: "Título / nome", subtitle: "Descrição", time: "Horário", image: "Imagem", url: "Link" };

function ListEditor({ value, fields, onChange }: { value: ListItem[]; fields: (keyof ListItem)[]; onChange: (v: ListItem[]) => void }) {
  const upd = (i: number, k: keyof ListItem, val: string | null) => onChange(value.map((it, j) => (j === i ? { ...it, [k]: val ?? "" } : it)));
  return (
    <div className="space-y-2">
      {value.map((it, i) => (
        <div key={i} className="grid gap-2 rounded-md border border-border p-3">
          <div className="flex justify-end"><Button type="button" size="icon" variant="ghost" aria-label="Remover item" onClick={() => onChange(value.filter((_, j) => j !== i))}><X className="size-4" /></Button></div>
          {fields.map((k) => k === "image"
            ? <UploadInput key={k} accept="image/*" image value={it.image ?? ""} onChange={(v) => upd(i, k, v)} />
            : <Input key={k} placeholder={LIST_LABELS[k]} value={it[k] ?? ""} onChange={(e) => upd(i, k, e.target.value)} />)}
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, {}])}><Plus className="size-4" /> Adicionar item</Button>
    </div>
  );
}
