import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    ["/admin", "/admin/"],
    ["/admin/agendamentos", "/admin/agendamentos"],
    ["/admin/configuracoes", "/admin/configuracoes"],
    ["/admin/diretoria", "/admin/diretoria"],
    ["/admin/editais", "/admin/editais"],
    ["/admin/emprestimos", "/admin/emprestimos"],
    ["/admin/eventos", "/admin/eventos"],
    ["/admin/inscricoes", "/admin/inscricoes"],
    ["/admin/ligas", "/admin/ligas"],
    ["/admin/materiais", "/admin/materiais"],
    ["/admin/odonto-day", "/admin/odonto-day"],
  ])("matches %s inside the staff layout", (path, routeId) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).toBe(routeId);
    expect(matches.map((match) => match.routeId)).toContain("/admin");
  });
});
