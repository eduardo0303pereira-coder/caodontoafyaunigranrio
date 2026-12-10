import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export { supabase };
export type Tables = Database["public"]["Tables"];
export type Row<T extends keyof Tables> = Tables[T]["Row"];

const TZ = "America/Sao_Paulo";

export function fmtDate(v: string | null | undefined): string {
  if (!v) return "—";
  return new Date(v).toLocaleDateString("pt-BR", { timeZone: TZ, day: "2-digit", month: "long", year: "numeric" });
}
export function fmtShortDate(v: string | null | undefined): string {
  if (!v) return "—";
  return new Date(v).toLocaleDateString("pt-BR", { timeZone: TZ });
}
export function fmtTime(v: string | null | undefined): string {
  if (!v) return "";
  return new Date(v).toLocaleTimeString("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
}
export function fmtDateTime(v: string | null | undefined): string {
  if (!v) return "—";
  return `${fmtShortDate(v)} às ${fmtTime(v)}`;
}

/** Turns a database error into a message the visitor can read. */
export function errorMessage(e: unknown): string {
  const msg = e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : "";
  if (msg.includes("duplicate key")) return "Já existe uma inscrição com este e-mail ou matrícula.";
  return msg || "Não foi possível concluir. Tente novamente.";
}

/** Uploads a file to the media bucket and returns a long-lived URL. */
export async function uploadMedia(file: File, folder: string): Promise<string> {
  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
  if (error) throw error;
  const { data, error: e2 } = await supabase.storage.from("media").createSignedUrl(path, 60 * 60 * 24 * 365 * 20);
  if (e2 || !data) throw e2 ?? new Error("Falha ao gerar link do arquivo");
  return data.signedUrl;
}

export async function logAction(action: string, entity: string, details?: string) {
  const { data } = await supabase.auth.getUser();
  await supabase.from("admin_logs").insert({
    action,
    entity,
    details: details ?? null,
    user_email: data.user?.email ?? null,
  });
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const first = rows[0] ?? {};
  const headers = Object.keys(first);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [headers.join(";"), ...rows.map((r) => headers.map((h) => esc(r[h])).join(";"))].join("\n");
}

export function downloadCsv(name: string, rows: Record<string, unknown>[]) {
  const blob = new Blob(["\ufeff" + toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type ListItem = { title?: string; subtitle?: string; time?: string; image?: string; url?: string };
export function asList(v: unknown): ListItem[] {
  return Array.isArray(v) ? (v as ListItem[]) : [];
}

/** Event registration status, shared by the public pages and the admin. */
export function registrationState(e: {
  registrations_open: boolean;
  registration_deadline: string | null;
  capacity: number | null;
  registered_count: number;
}, now: Date = new Date()): { open: boolean; label: string } {
  if (!e.registrations_open) return { open: false, label: "Inscrições encerradas" };
  if (e.registration_deadline && now > new Date(e.registration_deadline)) return { open: false, label: "Prazo encerrado" };
  if (e.capacity !== null && e.registered_count >= e.capacity) return { open: false, label: "Vagas esgotadas" };
  return { open: true, label: "Inscrições abertas" };
}

export function materialStatus(m: { unavailable: boolean; quantity_available: number }): "disponível" | "indisponível" | "esgotado" {
  if (m.unavailable) return "indisponível";
  if (m.quantity_available <= 0) return "esgotado";
  return "disponível";
}
