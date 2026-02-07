import { BadgeCheck, Film, Globe, Image as ImageIcon, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const services = [
  {
    title: "Creative Graphic Design",
    icon: ImageIcon,
    desc: "Logos, posters, flyers, and premium brand visuals.",
    cta: "Explore",
    to: "/graphic-design",
  },
  {
    title: "Professional Video Editing",
    icon: Film,
    desc: "Reels, shorts, promos, and cinematic edits with clarity.",
    cta: "Explore",
    to: "/video-editing",
  },
  {
    title: "Web Development Solutions",
    icon: Globe,
    desc: "High-trust websites and custom systems with premium motion.",
    cta: "Explore",
    to: "/web-development",
  },
  {
    title: "Cloud Project",
    icon: Rocket,
    desc: "Our professional team provides drone cinematography and professional camera coverage for music videos and corporate projects. Coming Soon!",
    comingSoon: true,
    cta: "Book a Day",
  },
];

export default function Services() {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="animate-fade-in">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Services</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">What we do</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Premium deliverables with a dark, high-contrast finish—designed to look expensive and feel effortless.
        </p>
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        {services.map((s) => (
          <Card key={s.title} className="glass group overflow-hidden rounded-3xl">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="glass inline-flex h-11 w-11 items-center justify-center rounded-2xl shadow-glow transition-transform duration-300 group-hover:scale-[1.06]">
                    <s.icon className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-6" />
                  </div>
                  <div>
                    <div className="font-display text-2xl tracking-tight">{s.title}</div>
                    {s.comingSoon && (
                      <div className="mt-1 inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/10 px-3 py-1 text-xs text-muted-foreground">
                        <BadgeCheck className="h-3.5 w-3.5" /> Coming Soon
                      </div>
                    )}
                  </div>
                </div>

                {s.to ? (
                  <a href={s.to}>
                    <Button variant={s.comingSoon ? "premium" : "hero"} className="min-w-[132px]">
                      {s.cta}
                    </Button>
                  </a>
                ) : (
                  <Button variant={s.comingSoon ? "premium" : "hero"} className="min-w-[132px]">
                    {s.cta}
                  </Button>
                )}
              </div>

              <p className="mt-4 text-sm text-muted-foreground">{s.desc}</p>

              <div className="mt-6 h-px w-full bg-border/70" />
              <p className="mt-4 text-xs text-muted-foreground">
                Tip: share your reference style and deadline—fastest way to lock a premium output.
              </p>
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
