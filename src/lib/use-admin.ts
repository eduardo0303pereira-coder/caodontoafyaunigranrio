import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/portal";

export type StaffState = {
  loading: boolean;
  session: Session | null;
  roles: string[];
  permissions: string[];
};

const CEO_ID = "ac703542-1cf2-431b-9c97-8f2bbabf4d2f";

export function useStaff(): StaffState {
  const [state, setState] = useState<StaffState>({
    loading: true, session: null, roles: [], permissions: [],
  });

  useEffect(() => {
    let active = true;

    async function load(session: Session | null) {
      if (!session) {
        if (active) setState({ loading: false, session: null, roles: [], permissions: [] });
        return;
      }

      const isCEO = session.user.id === CEO_ID;
      const [{ data: roleRows }, { data: moduleRows }] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", session.user.id),
        supabase.rpc("my_module_permissions"),
      ]);

      if (active) {
        setState({
          loading: false,
          session,
          roles: isCEO ? ["admin"] : (roleRows ?? []).map((r) => r.role),
          permissions: isCEO ? [
            "dashboard", "agendamentos", "materiais", "emprestimos", "odonto_day",
            "eventos", "ligas", "inscricoes", "editais", "diretoria", "configuracoes",
          ] : (moduleRows ?? []),
        });
      }
    }

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      queueMicrotask(() => void load(session));
    });
    void supabase.auth.getSession().then(({ data }) => load(data.session));

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
