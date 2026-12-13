import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brasao } from "@/components/site/Brasao";
import { supabase, errorMessage } from "@/lib/portal";

type Mode = "in" | "reset" | "signup";

export function LoginForm() {
  const [mode, setMode] = useState<Mode>("in");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    const confirmPassword = String(fd.get("confirmPassword") ?? "");
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === "signup") {
        if (password.length < 6) throw new Error("A senha precisa ter pelo menos 6 caracteres.");
        if (password !== confirmPassword) throw new Error("As senhas não coincidem.");
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/admin" },
        });
        if (error) throw error;
        setMsg({
          ok: true,
          text: data.session
            ? "Cadastro recebido! Sua solicitação está aguardando aprovação da Presidência."
            : "Cadastro iniciado! Confira seu e-mail para confirmar a conta. Depois, a Presidência poderá aprovar seu acesso.",
        });
        form.reset();
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setMsg({ ok: true, text: "Enviamos um link para redefinir sua senha." });
      }
    } catch (x) {
      const m = errorMessage(x);
      setMsg({ ok: false, text: m.includes("Invalid login") ? "E-mail ou senha incorretos." : m });
    } finally {
      setBusy(false);
    }
  }

  const title = mode === "signup" ? "Criar cadastro" : mode === "reset" ? "Recuperar senha" : "Entre com sua conta";
  return (
    <div className="grid min-h-screen place-items-center bg-navy px-4">
      <div className="w-full max-w-sm rounded-xl bg-card p-8">
        <div className="mx-auto size-20"><Brasao className="size-full" priority /></div>
        <h1 className="mt-4 text-center text-2xl font-semibold text-navy">Área da diretoria</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">{title}</p>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <div className="grid gap-1.5"><Label htmlFor="email">E-mail</Label><Input id="email" name="email" type="email" autoComplete="email" required className="h-11" /></div>
          {mode !== "reset" && <div className="grid gap-1.5"><Label htmlFor="password">Senha</Label><Input id="password" name="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={6} required className="h-11" /></div>}
          {mode === "signup" && <div className="grid gap-1.5"><Label htmlFor="confirmPassword">Confirmar senha</Label><Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={6} required className="h-11" /></div>}
          {msg && <p role="status" className={`text-sm ${msg.ok ? "text-success" : "text-destructive"}`}>{msg.text}</p>}
          <Button type="submit" disabled={busy} className="h-11">{busy ? "Aguarde…" : mode === "in" ? "Entrar" : mode === "signup" ? "Criar cadastro" : "Enviar link"}</Button>
        </form>
        <div className="mt-4 flex flex-col gap-2 text-center text-sm">
          {mode === "in" && <><button type="button" className="text-muted-foreground hover:underline" onClick={() => { setMode("reset"); setMsg(null); }}>Esqueci minha senha</button><button type="button" className="text-primary hover:underline" onClick={() => { setMode("signup"); setMsg(null); }}>Ainda não tenho cadastro</button></>}
          {mode !== "in" && <button type="button" className="text-primary hover:underline" onClick={() => { setMode("in"); setMsg(null); }}>Voltar para entrar</button>}
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">O cadastro não libera o painel automaticamente. A Presidência analisa e aprova cada solicitação antes de conceder acesso.</p>
          <a href="/" className="mt-2 text-muted-foreground hover:underline">← Voltar ao portal</a>
        </div>
      </div>
    </div>
  );
}
