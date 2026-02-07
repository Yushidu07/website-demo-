import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { HubGrid, HubCard } from "@/components/services/HubGrid";

const placeholders: Record<string, string> = {
  "business-sites": "/og-blackcloud.png",
  "custom-solutions": "/lovable-uploads/cc6c0c70-8e17-4d5f-9421-6cd89c9d970d.jpg",
};

export default function WebDevelopmentHub() {
  const navigate = useNavigate();

  const categories = useQuery({
    queryKey: ["categories", "web-development"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sub_services")
        .select("slug, name, description, sort_order, services!inner(slug)")
        .eq("services.slug", "web-development")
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
        image: placeholders[c.slug] ?? "/placeholder.svg",
      })),
    [categories.data],
  );

  return (
    <HubGrid
      eyebrow="Web Development"
      title="Web Development Solutions"
      subtitle="Choose a lane: premium static sites or custom dynamic systems — then drill into sub-services and samples." 
      columnsClass="md:grid-cols-2"
      cards={cards}
      onCardClick={(card) => navigate(`/web-development/${card.slug}`)}
    />
  );
}
