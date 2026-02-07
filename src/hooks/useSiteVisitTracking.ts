import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useSiteVisitTracking({
  sessionId,
  path,
}: {
  sessionId: string;
  path: string;
}) {
  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        // Keep payload minimal (no IP, no user id)
        const { error } = await supabase.from("site_visits").insert({
          session_id: sessionId,
          path,
        });
        if (error) throw error;
      } catch (e) {
        if (!cancelled) console.warn("visit tracking failed", e);
      }
    };

    // Fire-and-forget
    void run();

    return () => {
      cancelled = true;
    };
  }, [sessionId, path]);
}
