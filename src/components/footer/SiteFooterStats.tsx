import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSitePresence } from "@/hooks/useSitePresence";

export function SiteFooterStats() {
  // Presence is already started in SiteLayout; this keeps footer reactive too.
  const sessionId = localStorage.getItem("bc_session_id") || "footer";
  const { onlineCount } = useSitePresence({ sessionId, path: window.location.pathname });

  const visibility = useQuery({
    queryKey: ["footer_stats_visibility"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("global_settings")
        .select("show_footer_stats")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return !!(data as any)?.show_footer_stats;
    },
    refetchInterval: 30_000,
  });

  const stats = useQuery({
    queryKey: ["site_visit_counts"],
    enabled: visibility.data !== false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_site_visit_counts");
      if (error) throw error;
      return (data ?? {}) as { today?: number; month?: number; total?: number };
    },
    refetchInterval: 30_000,
  });

  if (visibility.data === false) return null;

  const today = stats.data?.today ?? 0;
  const month = stats.data?.month ?? 0;
  const total = stats.data?.total ?? 0;

  return (
    <div className="border-t border-border/60 bg-background/10 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-muted-foreground">
          Today visits: <span className="text-foreground">{today}</span> • This month: <span className="text-foreground">{month}</span> • Total: <span className="text-foreground">{total}</span>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          Online now: <span className="text-foreground">{onlineCount}</span>
        </div>
      </div>
    </div>
  );
}

