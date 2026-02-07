import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { HubGrid, HubCard } from "@/components/services/HubGrid";

const placeholders: Record<string, string> = {
  "social-media": "/lovable-uploads/f446ce5d-8ea0-4b6e-80e8-6354754f5663.jpg",
  "youtube-creators": "/lovable-uploads/cc6c0c70-8e17-4d5f-9421-6cd89c9d970d.jpg",
  "tuition-education": "/lovable-uploads/d6f34fa3-7ce8-4bce-b190-50b9dee9e13e.png",
  "event-personal": "/lovable-uploads/3bedad13-fce2-41ad-a4ff-8c44d1cd8ef2.jpg",
  "business-promotional": "/og-blackcloud.png",
  "motion-graphics": "/lovable-uploads/f446ce5d-8ea0-4b6e-80e8-6354754f5663.jpg",
};

export default function VideoEditingHub() {
  const navigate = useNavigate();

  const categories = useQuery({
    queryKey: ["categories", "video-editing"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sub_services")
        .select("slug, name, description, sort_order, services!inner(slug)")
        .eq("services.slug", "video-editing")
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
      eyebrow="Video Editing"
      title="Professional Video Editing"
      subtitle="Pick a category, then choose a sub-service to view samples and request a quote." 
      columnsClass="sm:grid-cols-2 lg:grid-cols-3"
      cards={cards}
      onCardClick={(card) => navigate(`/video-editing/${card.slug}`)}
    />
  );
}
