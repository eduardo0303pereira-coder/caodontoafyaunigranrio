import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/portal";

export function useSiteContent() {
  return useQuery({
    queryKey: ["site_content"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_content").select("key,value");
      if (error) throw error;
      const map: Record<string, string> = {};
      for (const r of data) map[r.key] = r.value;
      return map;
    },
  });
}
