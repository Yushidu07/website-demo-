import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FileImage, Layers, Presentation, Shirt, Sticker, Ticket, Type, Video } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const iconMap: Record<string, typeof FileImage> = {
  "logo-design": Type,
  "business-card-design": Layers,
  "letterhead-design": FileImage,
  "flyer-design": FileImage,
  "poster-design": FileImage,
  "banner-design": Sticker,
  "social-posts": FileImage,
  "facebook-cover": Layers,
  "instagram-post-story": FileImage,
  "youtube-thumbnail": Video,
  "tuition-class-poster": FileImage,
  "class-advertisement": FileImage,
  "tuition-flyer": FileImage,
  "tute-cover": FileImage,
  "youtube-class-thumbnail": Video,
  "school-event-poster": Ticket,
  "invitation-card": Ticket,
  "certificate-design": Presentation,
  "event-backdrop": Layers,
  "sticker-label": Sticker,
  "packaging-design": Layers,
  "book-cover": FileImage,
  "calendar-design": Presentation,
  "tshirt-design": Shirt,
  "ppt-design": Presentation,
};

function useGlobalSettings() {
  return useQuery({
    queryKey: ["global_settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("global_settings")
        .select("whatsapp_number, admin_email")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data ?? { whatsapp_number: "94700000000", admin_email: "admin@example.com" };
    },
  });
}

function useOfferBySlugs(serviceSlug: string, categorySlug: string, offerSlug: string) {
  return useQuery({
    queryKey: ["offer", serviceSlug, categorySlug, offerSlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_offers")
        .select(
          "id, slug, name, sub_services!inner(id, slug, services!inner(slug))",
        )
        .eq("slug", offerSlug)
        .eq("sub_services.slug", categorySlug)
        .eq("sub_services.services.slug", serviceSlug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

function useOffers(serviceSlug: string, categorySlug: string) {
  return useQuery({
    queryKey: ["offers", serviceSlug, categorySlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_offers")
        .select("id, slug, name, sort_order, sub_services!inner(slug, services!inner(slug))")
        .eq("sub_services.slug", categorySlug)
        .eq("sub_services.services.slug", serviceSlug)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

function useSamples(offerId?: string) {
  return useQuery({
    queryKey: ["samples", offerId],
    enabled: !!offerId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_samples")
        .select("id, kind, title, description, storage_path, external_url")
        .eq("offer_id", offerId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export default function ServiceCategoryAndOffer() {
  const navigate = useNavigate();
  const params = useParams();

  const categorySlug = params.categorySlug as string;
  const offerSlug = params.offerSlug as string | undefined;

  // Routes are mounted per-service (e.g. /video-editing/:categorySlug), so infer service from the first path segment.
  const serviceSlug = (typeof window !== "undefined" ? window.location.pathname.split("/").filter(Boolean)[0] : "") || "graphic-design";

  const settings = useGlobalSettings();

  const offers = useOffers(serviceSlug, categorySlug);
  const selectedOffer = useOfferBySlugs(serviceSlug, categorySlug, offerSlug ?? "");
  const samples = useSamples(selectedOffer.data?.id);

  const isDetail = !!offerSlug;

  const whatsappHref = useMemo(() => {
    const number = settings.data?.whatsapp_number ?? "94700000000";
    const offerName = selectedOffer.data?.name ?? "this";
    const msg = `Hello, I am interested in ${offerName} ${serviceSlug.replace(/-/g, " ")} services...`;
    return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
  }, [settings.data?.whatsapp_number, selectedOffer.data?.name, serviceSlug]);

  const grid = (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {(offers.data ?? []).map((o) => {
        const Icon = iconMap[o.slug] ?? FileImage;
        return (
          <button
            key={o.id}
            type="button"
            className={
              "group glass rounded-2xl px-4 py-4 text-left " +
              "transition-[transform,box-shadow,background-color] duration-300 ease-in-out " +
              "hover:-translate-y-0.5 hover:shadow-glow hover:bg-card/45"
            }
            onClick={() => navigate(`/${serviceSlug}/${categorySlug}/${o.slug}`)}
          >
            <div className="flex items-center gap-2">
              <div className="glass inline-flex h-8 w-8 items-center justify-center rounded-xl shadow-glow">
                <Icon className="h-4 w-4" />
              </div>
              <div className="font-display text-lg">{o.name}</div>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">Tap to view samples</div>
          </button>
        );
      })}
    </div>
  );

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Button variant="glass" size="sm" onClick={() => (isDetail ? navigate(`/${serviceSlug}/${categorySlug}`) : navigate(`/${serviceSlug}`))}>
            Back
          </Button>
          <p className="mt-6 text-xs uppercase tracking-[0.3em] text-muted-foreground">{serviceSlug.replace(/-/g, " ")}</p>
          <h1 className="mt-2 text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            <span className="bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">
              {isDetail ? selectedOffer.data?.name ?? "Loading…" : categorySlug.replace(/-/g, " ")}
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            {isDetail ? "Previous samples for this sub-category." : "Choose a sub-category to explore samples."}
          </p>
        </div>

        {isDetail ? (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="hero" size="lg">Contact</Button>
            </DialogTrigger>
            <DialogContent className="glass max-w-lg rounded-3xl border border-border/70 bg-background/30 p-0 shadow-glow backdrop-blur-2xl">
              <div className="p-6">
                <DialogHeader>
                  <DialogTitle className="font-display text-2xl tracking-tight">Request this service</DialogTitle>
                  <DialogDescription>
                    WhatsApp opens instantly. Email request is saved to the backend for admin review.
                  </DialogDescription>
                </DialogHeader>

                <div className="mt-6 grid gap-4">
                  <Card className="glass rounded-2xl">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="font-display text-lg">WhatsApp</div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Number: <span className="text-foreground">+{settings.data?.whatsapp_number}</span>
                          </p>
                        </div>
                        <a href={whatsappHref} target="_blank" rel="noreferrer">
                          <Button variant="premium" size="sm">Chat on WhatsApp</Button>
                        </a>
                      </div>
                    </CardContent>
                  </Card>

                  <EmailRequestCard
                    serviceSlug={serviceSlug}
                    offerSlug={offerSlug ?? categorySlug}
                    adminEmail={settings.data?.admin_email ?? "admin@example.com"}
                  />
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ) : null}
      </header>

      {!isDetail ? (
        <section className="mt-8">{grid}</section>
      ) : (
        <section className="mt-10">
          <div className="flex items-end justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl tracking-tight">Gallery</h2>
              <p className="mt-2 text-sm text-muted-foreground">Uploads update instantly when admin adds new samples.</p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(samples.data ?? []).map((item) => {
              const url = item.storage_path
                ? supabase.storage.from("service-media").getPublicUrl(item.storage_path).data.publicUrl
                : item.external_url ?? "";

              return (
                <Card key={item.id} className="glass overflow-hidden rounded-3xl">
                  {item.kind === "image" ? (
                    <img src={url} alt={item.title ?? "Sample"} className="h-64 w-full object-cover" loading="lazy" />
                  ) : item.kind === "youtube" ? (
                    <div className="aspect-video w-full">
                      <iframe
                        className="h-full w-full"
                        src={toYoutubeEmbed(url)}
                        title={item.title ?? "YouTube sample"}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <video className="h-64 w-full object-cover" src={url} controls />
                  )}
                  {(item.title || item.description) ? (
                    <CardContent className="p-5">
                      {item.title ? <div className="font-display text-lg">{item.title}</div> : null}
                      {item.description ? <p className="mt-2 text-sm text-muted-foreground">{item.description}</p> : null}
                    </CardContent>
                  ) : null}
                </Card>
              );
            })}

            {samples.isLoading ? (
              <Card className="glass rounded-3xl">
                <CardContent className="p-6 text-sm text-muted-foreground">Loading…</CardContent>
              </Card>
            ) : null}

            {!samples.isLoading && (samples.data?.length ?? 0) === 0 ? (
              <Card className="glass rounded-3xl">
                <CardContent className="p-6">
                  <div className="font-display text-lg">No samples yet</div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Add your first upload from Admin Dashboard → Media Manager.
                  </p>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </section>
      )}
    </main>
  );
}

function toYoutubeEmbed(url: string) {
  try {
    const u = new URL(url);
    const id = u.searchParams.get("v") ?? u.pathname.split("/").pop();
    return id ? `https://www.youtube.com/embed/${id}` : url;
  } catch {
    return url;
  }
}

function EmailRequestCard({
  serviceSlug,
  offerSlug,
  adminEmail,
}: {
  serviceSlug: string;
  offerSlug: string;
  adminEmail: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!name.trim() || !email.trim() || !description.trim()) {
      setError("Please fill in name, email, and description.");
      return;
    }

    setStatus("sending");
    const { error: insertError } = await supabase.from("contact_requests").insert({
      service_slug: serviceSlug,
      sub_service_slug: offerSlug,
      name: name.trim(),
      email: email.trim(),
      description: description.trim(),
    });

    if (insertError) {
      setStatus("error");
      setError(insertError.message);
      return;
    }

    setStatus("sent");
    setName("");
    setEmail("");
    setDescription("");
  };

  return (
    <Card className="glass rounded-2xl">
      <CardContent className="p-5">
        <div className="font-display text-lg">Email</div>
        <p className="mt-1 text-xs text-muted-foreground">
          No email is sent yet — this saves your request for admin review ({adminEmail}).
        </p>

        <div className="mt-4 grid gap-3">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" />
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you need"
          />

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {status === "sent" ? <p className="text-sm text-muted-foreground">Saved — we’ll reply soon.</p> : null}

          <Button variant="glass" onClick={() => submit().catch(() => {})} disabled={status === "sending"}>
            {status === "sending" ? "Submitting…" : "Submit request"}
          </Button>
          <p className="text-xs text-muted-foreground">(Actual email sending can be added later.)</p>
        </div>
      </CardContent>
    </Card>
  );
}
