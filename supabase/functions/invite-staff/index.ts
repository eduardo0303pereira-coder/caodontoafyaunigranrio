import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const CEO_ID = "ac703542-1cf2-431b-9c97-8f2bbabf4d2f";
const ALLOWED_MODULES = new Set(["dashboard","agendamentos","materiais","emprestimos","odonto_day","eventos","ligas","inscricoes","editais","diretoria","configuracoes"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Método não permitido." }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) throw new Error("Sessão não encontrada. Entre novamente.");
    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authClient = createClient(url, anonKey, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: { user }, error: authError } = await authClient.auth.getUser();
    if (authError || !user || user.id !== CEO_ID) return new Response(JSON.stringify({ error: "Somente a conta CEO pode enviar convites." }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const permissions = body.permissions;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Informe um e-mail válido.");
    if (!Array.isArray(permissions) || permissions.length === 0 || permissions.some((m: unknown) => typeof m !== "string" || !ALLOWED_MODULES.has(m))) throw new Error("Selecione ao menos uma área válida.");

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const siteUrl = (Deno.env.get("SITE_URL") ?? "https://caodontoafyaunigranrio.lovable.app").replace(/\/$/, "");
    const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: siteUrl + "/reset-password" });
    if (inviteError) throw new Error(inviteError.message);
    if (!invited.user) throw new Error("O convite não retornou uma conta válida.");

    const { error: roleError } = await admin.from("user_roles").upsert({ user_id: invited.user.id, role: "editor" }, { onConflict: "user_id,role", ignoreDuplicates: true });
    if (roleError) throw new Error("Convite enviado, mas falhou a configuração do acesso: " + roleError.message);
    const { error: clearError } = await admin.from("staff_module_permissions").delete().eq("user_id", invited.user.id);
    if (clearError) throw new Error("Convite enviado, mas falhou a gravação das permissões: " + clearError.message);
    const rows = [...new Set(permissions as string[])].map((module_key) => ({ user_id: invited.user!.id, module_key, created_by: CEO_ID }));
    const { error: permissionError } = await admin.from("staff_module_permissions").insert(rows);
    if (permissionError) throw new Error("Convite enviado, mas falhou a gravação das permissões: " + permissionError.message);

    return new Response(JSON.stringify({ ok: true, email }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Não foi possível enviar o convite." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});