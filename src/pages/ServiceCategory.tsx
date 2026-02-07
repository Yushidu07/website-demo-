import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export default function ServiceCategory({
  serviceSlug,
  eyebrow,
  subtitle,
}: {
  serviceSlug: string;
  eyebrow: string;
  subtitle: string;
}) {
  const navigate = useNavigate();
  const { categorySlug } = useParams();

  const offers = useQuery({
    queryKey: ["offers", serviceSlug, categorySlug],
    enabled: !!categorySlug,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_offers")
        .select("id, slug, name, sort_order, sub_services!inner(slug, services!inner(slug))")
        .eq("sub_services.services.slug", serviceSlug)
        .eq("sub_services.slug", categorySlug)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const prettyCategory = (categorySlug ?? "").replace(/-/g, " ");

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="animate-fade-in">
        <Button variant="glass" size="sm" onClick={() => navigate(`/${serviceSlug}`)}>
          Back
        </Button>
        <p className="mt-6 text-xs uppercase tracking-[0.3em] text-muted-foreground">{eyebrow}</p>
        <h1 className="mt-3 text-balance font-display text-4xl tracking-tight sm:text-5xl">{prettyCategory}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{subtitle}</p>
      </section>

      {offers.isLoading ? (
        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass rounded-2xl px-4 py-4">
              <div className="h-5 w-2/3 animate-pulse rounded-md bg-muted" />
              <div className="mt-3 h-3 w-1/2 animate-pulse rounded-md bg-muted" />
            </div>
          ))}
        </section>
      ) : offers.isError ? (
        <section className="mt-10 glass rounded-3xl p-6">
          <div className="font-display text-lg tracking-tight">Unable to load sub-categories</div>
          <p className="mt-2 text-sm text-muted-foreground">
            {(offers.error as Error)?.message ?? "Unknown error"}
          </p>
          <div className="mt-4">
            <Button variant="glass" onClick={() => offers.refetch()}>
              Try again
            </Button>
          </div>
        </section>
      ) : (offers.data ?? []).length === 0 ? (
        <section className="mt-10 glass rounded-3xl p-6">
          <div className="font-display text-lg tracking-tight">No sub-categories found</div>
          <p className="mt-2 text-sm text-muted-foreground">
            This category doesn’t have any items yet. If you’re an admin, add offers in the Admin Dashboard.
          </p>
        </section>
      ) : (
        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(offers.data ?? []).map((o, idx) => (
            <button
              key={o.id}
              type="button"
              className="group glass rounded-2xl px-4 py-4 text-left transition-[transform,box-shadow,background-color] duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-glow hover:bg-card/45"
              style={{ animationDelay: `${idx * 60}ms` }}
              onClick={() => navigate(`/${serviceSlug}/${categorySlug}/${o.slug}`)}
            >
              <div className="font-display text-lg">{o.name}</div>
              <div className="mt-1 text-xs text-muted-foreground">View samples</div>
            </button>
          ))}
        </section>
      )}
    </main>
  );
}
