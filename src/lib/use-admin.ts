import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/portal";

// This immutable Auth user ID is the portal owner configured in the database.
// It is used only to render the owner interface; database/RLS policies remain
// the authority for every protected read and write.
const PORTAL_OWNER_ID = "ac703542-1cf2-431b-9c97-8f2bbabf4d2f";

const MODULES = [
  "dashboard", "agendamentos", "materiais", "emprestimos", "odonto_day",
  "eventos", "ligas", "inscricoes", "editais", "diretoria", "configuracoes",
] as const;

export type StaffState = {
  loading: boolean;
  session: Session | null;
  roles: string[];
  permissions: string[];
  position: "presidente" | "secretario" | "diretor" | null;
};

const EMPTY_STATE: StaffState = {
  loading: true, session: null, roles: [], permissions: [], position: null,
};

export function useStaff(): StaffState {
  const [state, setState] = useState<StaffState>(EMPTY_STATE);

  useEffect(() => {
    let active = true;

    async function load(session: Session | null) {
      if (!session) {
        if (active) setState({ ...EMPTY_STATE, loading: false });
        return;
      }

      const isOwner = session.user.id === PORTAL_OWNER_ID;

      try {
        const [{ data: position }, { data: roleRows }] = await Promise.all([
          supabase.rpc("my_staff_position"),
          supabase.from("user_roles").select("role").eq("user_id", session.user.id),
        ]);

        // The owner identity comes from the authenticated Supabase user ID,
        // never from an editable profile field or a client-supplied email.
        const resolvedPosition = isOwner
          ? "presidente"
          : (position ?? null) as StaffState["position"];

        let permissions: string[] = [];
        if (isOwner) {
          permissions = [...MODULES];
        } else if (resolvedPosition) {
          const checks = await Promise.all(
            MODULES.map(async (module) => {
              const { data, error } = await supabase.rpc("has_module_access", {
                _module: module,
              });
              return !error && data === true ? module : null;
            }),
          );
          permissions = checks.filter((module): module is NonNullable<typeof module> => module !== null);
        }

        if (active) setState({
          loading: false,
          session,
          roles: isOwner ? ["admin"] : (roleRows ?? []).map((r) => r.role),
          permissions,
          position: resolvedPosition,
        });
      } catch {
        // Keep the verified owner able to reach the interface even if a
        // secondary lookup fails. Protected data still depends on database RLS.
        if (active) setState({
          loading: false,
          session,
          roles: isOwner ? ["admin"] : [],
          permissions: isOwner ? [...MODULES] : [],
          position: isOwner ? "presidente" : null,
        });
      }
    }

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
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
