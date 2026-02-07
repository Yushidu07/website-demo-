import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { HubGrid, HubCard } from "@/components/services/HubGrid";

const graphicImages: Record<string, string> = {
  "logo-branding": "/lovable-uploads/3bedad13-fce2-41ad-a4ff-8c44d1cd8ef2.jpg",
  "advertising-print": "/lovable-uploads/cc6c0c70-8e17-4d5f-9421-6cd89c9d970d.jpg",
  "social-media-designs": "/lovable-uploads/f446ce5d-8ea0-4b6e-80e8-6354754f5663.jpg",
  "tuition-education": "/lovable-uploads/d6f34fa3-7ce8-4bce-b190-50b9dee9e13e.png",
  "event-invitation": "/og-blackcloud.png",
  "packaging-label": "/lovable-uploads/3bedad13-fce2-41ad-a4ff-8c44d1cd8ef2.jpg",
  "publication-book": "/lovable-uploads/cc6c0c70-8e17-4d5f-9421-6cd89c9d970d.jpg",
  "apparel-print": "/lovable-uploads/f446ce5d-8ea0-4b6e-80e8-6354754f5663.jpg",
  "corporate-presentation": "/og-blackcloud.png",
};

export default function GraphicDesignHub() {
  const navigate = useNavigate();

  const categories = useQuery({
    queryKey: ["categories", "graphic-design"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sub_services")
        .select("id, slug, name, description, sort_order, services!inner(slug)")
        .eq("services.slug", "graphic-design")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const cards: HubCard[] = useMemo(
    () =>
      (categories.data ?? []).map((c) => ({
        slug: c.slug,
        title: c.name,
        description: c.description ?? "",
        image: graphicImages[c.slug] ?? "/placeholder.svg",
      })),
    [categories.data],
  );

  return (
    <HubGrid
      eyebrow="Graphic Design"
      title="Creative Graphic Design Hub"
      subtitle="Choose a category, then select a sub-service to view samples and request a quote via Liquid Glass contact." 
      columnsClass="sm:grid-cols-2 lg:grid-cols-3"
      cards={cards}
      onCardClick={(card) => navigate(`/graphic-design/${card.slug}`)}
    />
  );
}

