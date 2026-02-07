import { useEffect, useMemo, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteChatWidget } from "@/components/chat/SiteChatWidget";
import { useSitePresence } from "@/hooks/useSitePresence";
import { useSiteVisitTracking } from "@/hooks/useSiteVisitTracking";

export function SiteLayout() {
  const ref = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  const sessionId = useMemo(() => {
    const key = "bc_session_id";
    const existing = localStorage.getItem(key);
    if (existing) return existing;

    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `sess_${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(key, id);
    return id;
  }, []);

  useSiteVisitTracking({ sessionId, path: location.pathname });
  useSitePresence({ sessionId, path: location.pathname });

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  // Signature moment: pointer-driven spotlight via CSS vars (--mx/--my)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handle = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      el.style.setProperty("--mx", `${x}%`);
      el.style.setProperty("--my", `${y}%`);
    };

    el.addEventListener("pointermove", handle);
    return () => el.removeEventListener("pointermove", handle);
  }, []);

  const wrapperClass = useMemo(() => "min-h-screen w-full ambient-spotlight", []);

  return (
    <div ref={ref} className={wrapperClass}>
      <SiteHeader />
      <Outlet />
      <SiteFooter />

      {/* Floating assistant (all pages) */}
      <SiteChatWidget />
    </div>
  );
}
