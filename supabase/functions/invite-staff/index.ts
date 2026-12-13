import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ALLOWED_POSITIONS = new Set(["presidente", "secretario", "diretor"]);
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return json({ error: "Sessão não encontrada. Entre novamente." }, 401);
    }

    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) {
      throw new Error("Configuração de autenticação incompleta no servidor.");
    }

    const authClient = createClient(url, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await authClient.auth.getUser();
    if (authError || !user) return json({ error: "Sessão inválida. Entre novamente." }, 401);

    const { data: owner, error: ownerError } = await authClient.rpc("is_portal_owner");
    if (ownerError) throw new Error("Não foi possível validar a autorização da Presidência: " + ownerError.message);
    if (!owner) return json({ error: "Somente a Presidência pode enviar convites." }, 403);

    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const position = String(body.position ?? "");
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      throw new Error("Informe um e-mail válido.");
    }
    if (!ALLOWED_POSITIONS.has(position)) {
      throw new Error("Selecione um dos três cargos disponíveis.");
    }

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Reuse an existing Auth account instead of attempting a duplicate invite.
    let existingUser = null;
    for (let page = 1; page <= 20; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 500 });
      if (error) throw new Error("Não foi possível verificar se a conta já existe: " + error.message);
      existingUser = data.users.find((candidate) => candidate.email?.toLowerCase() === email) ?? null;
      if (existingUser || data.users.length < 500) break;
    }

    let inviteSent = false;
    if (!existingUser) {
      const siteUrl = (Deno.env.get("SITE_URL") ?? "https://caodontoafyaunigranrio.lovable.app").replace(/\\/$/, "");
      const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(
        email,
        { redirectTo: siteUrl + "/reset-password" },
      );
      if (inviteError) throw new Error("Não foi possível enviar o convite: " + inviteError.message);
      if (!invited.user) throw new Error("O convite não retornou uma conta válida.");
      inviteSent = true;
    }

    // The database function enforces the official position and owner-only rules.
    const { error: positionError } = await authClient.rpc("grant_staff_position", {
      _email: email,
      _position: position,
    });
    if (positionError) {
      const prefix = inviteSent
        ? "O convite foi enviado, mas não foi possível atribuir o cargo: "
        : "A conta já existe, mas não foi possível atribuir o cargo: ";
      throw new Error(prefix + positionError.message);
    }

    return json({
      ok: true,
      email,
      existingAccount: Boolean(existingUser),
      inviteSent,
      message: existingUser
        ? "Conta existente localizada e cargo atualizado."
        : "Convite enviado com sucesso.",
    });
  } catch (error) {
    return json({
      error: error instanceof Error ? error.message : "Não foi possível concluir o cadastro.",
    }, 400);
  }
});
