import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/emprestimos")({ component: Page });

function Page() {
  return (
    <div>
      <h1 className="text-3xl font-semibold text-navy">Empréstimos e devoluções</h1>
      <p className="mt-2 text-muted-foreground">Gerenciamento desta seção em construção.</p>
    </div>
  );
}
