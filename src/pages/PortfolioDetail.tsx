import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MessageCircle, ArrowLeft, Images } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import posterHero from "@/assets/portfolio-upload-1768489960225.jpg";
import portfolio01 from "@/assets/portfolio-01.png";
import portfolio02 from "@/assets/portfolio-02.png";
import portfolio03 from "@/assets/portfolio-03.png";

type PortfolioProject = {
  slug: string;
  category: string;
  title: string;
  description: string;
  gallery: Array<{ src: string; alt: string }>;
};

const projects: Record<string, PortfolioProject> = {
  "poster-system": {
    slug: "poster-system",
    category: "Graphic Design",
    title: "Poster System",
    description:
      "A high-contrast poster system built for clarity, hierarchy, and premium impact—optimized for both print and social platforms.",
    gallery: [
      {
        src: posterHero,
        alt: "Poster design sample (uploaded)",
      },
    ],
  },
  "web-ui-concept": {
    slug: "web-ui-concept",
    category: "Web Development",
    title: "Web UI Concept",
    description:
      "A premium web UI concept focused on hierarchy, spacing, and high-trust presentation for modern brands.",
    gallery: [
      { src: portfolio01, alt: "Web UI concept sample 1" },
      { src: portfolio02, alt: "Web UI concept sample 2" },
      { src: portfolio03, alt: "Web UI concept sample 3" },
    ],
  },
  "cinematic-edit": {
    slug: "cinematic-edit",
    category: "Video Editing",
    title: "Cinematic Edit",
    description:
      "A cinematic edit style sample—tight pacing, clean cuts, and a premium grade intended for high-impact storytelling.",
    gallery: [{ src: portfolio02, alt: "Cinematic edit style frame" }],
  },
};

export default function PortfolioDetail() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [open, setOpen] = useState(false);

  const project = useMemo(() => {
    const key = (slug ?? "").toLowerCase();
    return projects[key] ?? null;
  }, [slug]);

  const whatsappHref = useMemo(() => {
    if (!project) return "#";

    // TODO: Make number CMS-configurable when Admin CMS is implemented
    const supportNumber = "94700000000";

    const message = `Hello, I am interested in ${project.title} (${project.category}) services.`;
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${supportNumber}?text=${encoded}`;
  }, [project]);

  if (!project) {
    const available = Object.values(projects);

    return (
      <main className="mx-auto w-full max-w-7xl px-6 py-12">
        <section className="glass rounded-3xl p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="font-display text-2xl tracking-tight">Project not found</h1>
            <Button variant="glass" onClick={() => navigate("/home")}>
              Back to Home
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            The link may be outdated. Choose one of the available projects below.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {available.map((p) => (
              <button
                key={p.slug}
                type="button"
                className="group glass rounded-2xl px-4 py-4 text-left transition-[transform,box-shadow,background-color] duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-glow hover:bg-card/45"
                onClick={() => navigate(`/portfolio/${p.slug}`)}
              >
                <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{p.category}</div>
                <div className="mt-2 font-display text-lg">{p.title}</div>
                <div className="mt-1 text-xs text-muted-foreground">Open project</div>
              </button>
            ))}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Button variant="glass" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft />
            Back
          </Button>
          <p className="mt-6 text-xs uppercase tracking-[0.3em] text-muted-foreground">{project.category}</p>
          <h1 className="mt-2 text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            <span className="bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">
              {project.title}
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">{project.description}</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="hero" size="lg">Request Service</Button>
          </DialogTrigger>
          <DialogContent className="glass max-w-lg rounded-3xl border border-border/70 bg-background/30 p-0 shadow-glow backdrop-blur-2xl">
            <div className="p-6">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl tracking-tight">Request {project.title}</DialogTitle>
                <DialogDescription>
                  Chat on WhatsApp with a pre-filled message. (Email option can be added next.)
                </DialogDescription>
              </DialogHeader>

              <div className="mt-6 grid gap-4">
                <Card className="glass rounded-2xl">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-display text-lg">
                          <MessageCircle className="h-4 w-4" />
                          WhatsApp
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Support number: <span className="text-foreground">+94 70 000 0000</span>
                        </p>
                        <p className="mt-3 text-xs text-muted-foreground">
                          Message: “Hello, I am interested in {project.title} services…"
                        </p>
                      </div>
                      <a href={whatsappHref} target="_blank" rel="noreferrer">
                        <Button variant="premium" size="sm">Chat on WhatsApp</Button>
                      </a>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex justify-end">
                  <Button variant="glass" onClick={() => setOpen(false)}>Close</Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </header>

      <section className="mt-12">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl tracking-tight">Gallery</h2>
            <p className="mt-2 text-sm text-muted-foreground">Previous work samples for this service.</p>
          </div>
          <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
            <Images className="h-4 w-4" />
            {project.gallery.length} item{project.gallery.length === 1 ? "" : "s"}
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {project.gallery.map((item) => (
            <Card key={item.src} className="glass overflow-hidden rounded-3xl">
              <img
                src={item.src}
                alt={item.alt}
                className="h-64 w-full object-cover"
                loading="lazy"
              />
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
