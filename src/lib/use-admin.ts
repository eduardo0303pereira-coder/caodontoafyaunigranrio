import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/portal";

export type StaffState = { loading: boolean; session: Session | null; roles: string[] };

export function useStaff(): StaffState {
  const [state, setState] = useState<StaffState>({ loading: true, session: null, roles: [] });
  useEffect(() => {
    let active = true;
    async function load(session: Session | null) {
      if (!session) return active && setState({ loading: false, session: null, roles: [] });
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id);
      if (active) setState({ loading: false, session, roles: (data ?? []).map((r) => r.role) });
    }
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setTimeout(() => void load(s), 0); });
    void supabase.auth.getSession().then(({ data }) => load(data.session));
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);
  return state;
}
