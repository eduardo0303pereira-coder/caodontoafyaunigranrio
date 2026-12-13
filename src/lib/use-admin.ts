import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/portal";

export type StaffState = {
  loading: boolean;
  session: Session | null;
  roles: string[];
  permissions: string[];
  position: "presidente" | "secretario" | "diretor" | null;
};

export function useStaff(): StaffState {
  const [state, setState] = useState<StaffState>({
    loading: true, session: null, roles: [], permissions: [], position: null,
  });

  useEffect(() => {
    let active = true;
    async function load(session: Session | null) {
      if (!session) {
        if (active) setState({ loading: false, session: null, roles: [], permissions: [], position: null });
        return;
      }
      const [{ data: position }, { data: moduleRows }, { data: roleRows }] = await Promise.all([
        supabase.rpc("my_staff_position"),
        supabase.rpc("my_module_permissions"),
        supabase.from("user_roles").select("role").eq("user_id", session.user.id),
      ]);
      if (active) setState({
        loading: false, session,
        roles: (roleRows ?? []).map((r) => r.role),
        permissions: (moduleRows ?? []) as string[],
        position: (position ?? null) as StaffState["position"],
      });
    }
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      queueMicrotask(() => void load(session));
    });
    void supabase.auth.getSession().then(({ data }) => load(data.session));
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);
  return state;
}
