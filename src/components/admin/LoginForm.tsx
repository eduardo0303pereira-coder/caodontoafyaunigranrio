import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brasao } from "@/components/site/Brasao";
import { supabase, errorMessage } from "@/lib/portal";

export function LoginForm() {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "");
    const password = String(fd.get("password") ?? "");
    setBusy(true); setMsg(null);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === "up") {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
        if (error) throw error;
        setMsg({ ok: true, text: "Conta criada. Confirme pelo link enviado ao seu e-mail e depois entre. Um administrador precisa liberar seu acesso." });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setMsg({ ok: true, text: "Enviamos um link para redefinir sua senha." });
      }
    } catch (x) {
      const m = errorMessage(x);
      setMsg({ ok: false, text: m.includes("Invalid login") ? "E-mail ou senha incorretos." : m });
    } finally { setBusy(false); }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-navy px-4">
      <div className="w-full max-w-sm rounded-xl bg-card p-8">
        <div className="mx-auto size-20"><Brasao className="size-full" priority /></div>
        <h1 className="mt-4 text-center text-2xl font-semibold text-navy">Área da diretoria</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">{mode === "in" ? "Entre com sua conta" : mode === "up" ? "Criar conta de acesso" : "Recuperar senha"}</p>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <div className="grid gap-1.5"><Label htmlFor="email">E-mail</Label><Input id="email" name="email" type="email" required className="h-11" /></div>
          {mode !== "reset" && <div className="grid gap-1.5"><Label htmlFor="password">Senha</Label><Input id="password" name="password" type="password" minLength={6} required className="h-11" /></div>}
          {msg && <p className={`text-sm ${msg.ok ? "text-success" : "text-destructive"}`}>{msg.text}</p>}
          <Button type="submit" disabled={busy} className="h-11">{busy ? "Aguarde…" : mode === "in" ? "Entrar" : mode === "up" ? "Criar conta" : "Enviar link"}</Button>
        </form>
        <div className="mt-4 flex flex-col gap-1 text-center text-sm">
          {mode !== "in" && <button className="text-primary hover:underline" onClick={() => setMode("in")}>Já tenho conta</button>}
          {mode === "in" && <button className="text-primary hover:underline" onClick={() => setMode("up")}>Criar conta</button>}
          {mode === "in" && <button className="text-muted-foreground hover:underline" onClick={() => setMode("reset")}>Esqueci minha senha</button>}
          <a href="/" className="mt-2 text-muted-foreground hover:underline">← Voltar ao portal</a>
        </div>
      </div>
    </div>
  );
}
