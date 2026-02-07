import { useEffect, useState } from "react";
import { sitePresence } from "@/lib/sitePresence";

export function useSitePresence({
  sessionId,
  path,
}: {
  sessionId: string;
  path: string;
}) {
  const [onlineCount, setOnlineCount] = useState(() => sitePresence.getCount());

  useEffect(() => {
    let alive = true;

    const unsub = sitePresence.subscribe((c) => {
      if (alive) setOnlineCount(c);
    });

    void sitePresence.start(sessionId);

    // Heartbeat every 20s so presence stays fresh
    const t = window.setInterval(() => {
      void sitePresence.heartbeat({ path });
    }, 20_000);

    return () => {
      alive = false;
      unsub();
      window.clearInterval(t);
    };
  }, [sessionId, path]);

  return { onlineCount };
}
