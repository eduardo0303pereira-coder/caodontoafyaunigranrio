import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ALLOWED_POSITIONS = new Set(["presidente","secretario","diretor"]);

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
    if (authError || !user) return new Response(JSON.stringify({ error: "Sessão inválida." }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: owner, error: ownerError } = await authClient.rpc("is_portal_owner");
    if (ownerError || !owner) return new Response(JSON.stringify({ error: "Somente a Presidência pode enviar convites." }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const position = String(body.position ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Informe um e-mail válido.");
    if (!ALLOWED_POSITIONS.has(position)) throw new Error("Selecione um dos três cargos disponíveis.");

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const siteUrl = (Deno.env.get("SITE_URL") ?? "https://caodontoafyaunigranrio.lovable.app").replace(/\/$/, "");
    const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: siteUrl + "/reset-password" });
    if (inviteError) throw new Error(inviteError.message);
    if (!invited.user) throw new Error("O convite não retornou uma conta válida.");

    const { error: positionError } = await authClient.rpc("grant_staff_position", { _email: email, _position: position });
    if (positionError) throw new Error("Convite enviado, mas não foi possível atribuir o cargo: " + positionError.message);

    return new Response(JSON.stringify({ ok: true, email }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Não foi possível enviar o convite." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});