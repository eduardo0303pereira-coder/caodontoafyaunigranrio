import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/odonto-day")({ component: Page });

function Page() {
  return (
    <div>
      <h1 className="text-3xl font-semibold text-navy">Odonto Day</h1>
      <p className="mt-2 text-muted-foreground">Gerenciamento desta seção em construção.</p>
    </div>
  );
}
