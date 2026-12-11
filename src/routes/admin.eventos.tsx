import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/eventos")({ component: Page });

function Page() {
  return (
    <div>
      <h1 className="text-3xl font-semibold text-navy">Palestras e eventos</h1>
      <p className="mt-2 text-muted-foreground">Gerenciamento desta seção em construção.</p>
    </div>
  );
}
