import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase, errorMessage } from "@/lib/portal";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Redefinir senha" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setErr(errorMessage(error));
    void navigate({ to: "/admin" });
  }
  return (
    <div className="grid min-h-screen place-items-center bg-navy px-4">
      <form onSubmit={submit} className="grid w-full max-w-sm gap-4 rounded-xl bg-card p-8">
        <h1 className="text-2xl font-semibold text-navy">Nova senha</h1>
        <div className="grid gap-1.5"><Label htmlFor="password">Nova senha</Label><Input id="password" name="password" type="password" minLength={6} required className="h-11" /></div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <Button type="submit" className="h-11">Salvar senha</Button>
      </form>
    </div>
  );
}
