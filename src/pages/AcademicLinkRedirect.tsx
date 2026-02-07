import { useEffect, useMemo } from "react";
import { Loader2, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AcademicLink = {
  id: string;
  audience: string;
  link_key: string;
  label: string;
  url: string;
  delay_seconds: number;
};

export default function AcademicLinkRedirect() {
  const navigate = useNavigate();
  const { audience, linkKey } = useParams();

  const link = useQuery({
    queryKey: ["academic_link", audience, linkKey],
    enabled: !!audience && !!linkKey,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("academic_links")
        .select("id,audience,link_key,label,url,delay_seconds,is_active")
        .eq("audience", audience)
        .eq("link_key", linkKey)
        .eq("is_active", true)
        .maybeSingle();

      if (error) throw error;
      return (data ?? null) as AcademicLink | null;
    },
  });

  const seconds = useMemo(() => {
    const s = link.data?.delay_seconds ?? 5;
    return Number.isFinite(s) && s > 0 ? s : 5;
  }, [link.data?.delay_seconds]);

  useEffect(() => {
    if (!link.data?.url) return;

    const t = window.setTimeout(() => {
      window.location.assign(link.data!.url);
    }, seconds * 1000);

    return () => window.clearTimeout(t);
  }, [link.data?.url, seconds]);

  const title = link.isLoading
    ? "Loading…"
    : link.isError || !link.data
      ? "Link not found"
      : "Opening…";

  const description = link.isLoading
    ? "Preparing your resource…"
    : link.isError || !link.data
      ? "This resource link may be missing or disabled."
      : `Opening “${link.data.label}” in ${seconds}s.`;

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <div
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-[min(30rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2",
          "animate-enter motion-reduce:animate-none",
        )}
        role="dialog"
        aria-label="Redirecting"
      >
        <div className="glass flex max-h-[calc(100vh-1.5rem)] flex-col overflow-hidden rounded-3xl border border-border/70 bg-background/30 shadow-glow backdrop-blur-2xl">
          <div className="h-1 w-full bg-primary/20" />

          <div className="flex items-start justify-between gap-4 border-b border-border/60 px-5 py-4">
            <div className="flex min-w-0 items-start gap-3">
              <div className="glass mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-border/70">
                <Loader2 className={cn("h-4 w-4", link.isError || !link.data ? "opacity-60" : "animate-spin")} />
              </div>
              <div className="min-w-0">
                <div className="font-display text-2xl tracking-tight">{title}</div>
                <div className="mt-1 text-sm text-muted-foreground">{description}</div>

                {!link.isError && link.data?.url ? (
                  <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/50 animate-bounce [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/50 animate-bounce [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/50 animate-bounce" />
                  </div>
                ) : null}
              </div>
            </div>

            <Button
              variant="glass"
              size="icon"
              onClick={() => navigate("/academic-hub")}
              aria-label="Close"
              className="shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 px-5 py-4">
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="absolute inset-0 opacity-70 [mask-image:linear-gradient(90deg,transparent,black,transparent)]">
                <div className="h-full w-[45%] animate-[slide-in-right_1.1s_ease-in-out_infinite] rounded-full bg-primary/35" />
              </div>
            </div>

            {link.error ? (
              <p className="mt-3 text-xs text-muted-foreground">{(link.error as Error).message}</p>
            ) : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button variant="glass" onClick={() => navigate("/academic-hub")}>Cancel</Button>
              {link.data?.url ? (
                <a href={link.data.url} target="_blank" rel="noreferrer">
                  <Button variant="premium">Open now</Button>
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
