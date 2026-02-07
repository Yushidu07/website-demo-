import { useMemo, useState } from "react";
import { ShieldCheck, Sparkles, Stars } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import p2 from "@/assets/portfolio-02.png";
import p3 from "@/assets/portfolio-03.png";
import selectedWorkImage from "@/assets/portfolio-selected-replace.jpg";
import designVideo from "@/assets/asd-highlight.mp4";

const portfolio = [
  {
    slug: "graphic-design",
    title: "Creative Graphic Design",
    tag: "Graphic Design Hub",
    image: selectedWorkImage,
    to: "/graphic-design",
  },
  {
    slug: "cinematic-edit",
    title: "Cinematic Edit",
    tag: "Video Editing Hub",
    image: p2,
    to: "/video-editing",
  },
  {
    slug: "web-ui-concept",
    title: "Web UI Concept",
    tag: "Web Development Hub",
    image: p3,
    to: "/web-development",
  },
];
export default function Home() {
  const [muted, setMuted] = useState(true);
  const heroTitle = useMemo(() => "Premium Creative Solutions by Yushi Creation", []);
  return <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div className="animate-fade-in">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">BlackCloud • Yushi Graphics</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            <span className="bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">
              {heroTitle}
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            High-contrast, premium visuals—from posters and reels to modern web experiences. Built with clarity, depth, and
            cinematic polish.
          </p>

          <div id="get-started" className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="/services">
              <Button variant="hero" size="lg">
                Explore Services
              </Button>
            </a>
            <a href="/counseling">
              <Button variant="glass" size="lg">
                Book a Session
              </Button>
            </a>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              {
                key: "trust",
                title: "Trust & Transparency",
                sub: "Security & partnership",
                Icon: ShieldCheck,
                detail:
                  "Your vision is safe with us. We prioritize transparent communication, milestone-based approvals, and a workflow that keeps you in the driver's seat. No hidden surprises—just honest collaboration.",
              },
              {
                key: "quality",
                title: "Cinematic Quality",
                sub: "Excellence & precision",
                Icon: Stars,
                detail:
                  "We don't just design; we craft experiences. Every pixel is polished to industry standards, ensuring high-contrast, depth, and a premium finish that elevates your brand above the competition.",
              },
              {
                key: "time",
                title: "On-Time Delivery",
                sub: "Reliability & efficiency",
                Icon: Sparkles,
                detail:
                  "We respect your deadlines as much as our art. Our disciplined timeline management ensures your project is delivered perfectly polished, exactly when promised. Speed without compromise.",
              },
            ].map(({ key, title, sub, Icon, detail }) => (
              <div
                key={key}
                className={
                  "group glass rounded-2xl px-4 py-4 " +
                  "transition-[transform,box-shadow,background-color] duration-300 ease-in-out will-change-transform " +
                  "hover:scale-[1.05] hover:shadow-glow hover:bg-card/45 " +
                  "motion-reduce:transition-none motion-reduce:hover:scale-100"
                }
              >
                <div className="flex items-center gap-2">
                  <div className="glass inline-flex h-8 w-8 items-center justify-center rounded-xl transition-transform duration-300 ease-in-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="font-display text-lg">{title}</div>
                </div>

                <div className="mt-1 text-xs text-muted-foreground">{sub}</div>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:hidden">{detail}</p>

                <div className="hidden sm:block">
                  <div className="mt-3 max-h-0 overflow-hidden transition-[max-height] duration-300 ease-in-out group-hover:max-h-40 motion-reduce:transition-none">
                    <p className="text-sm leading-relaxed text-muted-foreground opacity-0 transition-opacity duration-300 delay-100 group-hover:opacity-100 motion-reduce:transition-none">
                      {detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="glass relative overflow-hidden rounded-3xl p-6 shadow-glow">
            <div className="relative flex items-center gap-6">
              <div className="relative shrink-0 aspect-square h-28 w-28 overflow-hidden rounded-full border border-border/70">
                <img alt="Profile photo of Yushidu Sathsara Dhanapala" className="h-full w-full object-cover" loading="lazy" src="/lovable-uploads/d6f34fa3-7ce8-4bce-b190-50b9dee9e13e.png" />
                <div className="pointer-events-none absolute -inset-2 rounded-full shadow-glow" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-xl tracking-tight">Yushidu Sathsara Dhanapala</div>
                <div className="mt-1 text-sm text-muted-foreground">Professional Creator • ICT Teacher • Service Provider</div>
                <div className="mt-2 text-xs text-muted-foreground">
                  Trusted by students, creators, and teams that value clarity and premium finish.
                </div>
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-border/70">
              <video className="h-44 w-full object-cover opacity-90" src={designVideo} autoPlay loop muted={muted} playsInline />
            </div>

            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
            </p>
              <Button variant="glass" size="sm" onClick={() => setMuted(m => !m)}>
                {muted ? "Unmute" : "Mute"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl tracking-tight">Selected Work</h2>
            <p className="mt-2 text-sm text-muted-foreground">A quick look at the style direction—clean, bold, premium.</p>
          </div>
          <Link to="/services" className="hidden sm:block">
            <Button variant="glass">View Services</Button>
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {portfolio.map((item) => (
            <Link key={item.slug} to={(item as any).to ?? `/portfolio/${item.slug}`} className="block">
              <Card className="glass overflow-hidden rounded-3xl transition-transform duration-300 hover:-translate-y-0.5">
                <img
                  src={item.image}
                  alt={`${item.title} — ${item.tag}`}
                  className="h-44 w-full object-cover"
                  loading="lazy"
                />
                <CardContent className="p-5">
                  <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{item.tag}</div>
                  <div className="mt-2 font-display text-xl tracking-tight">{item.title}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </main>;
}