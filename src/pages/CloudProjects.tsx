import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CloudProjects() {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="animate-fade-in">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Cloud Projects</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">BlackCloud Projects</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Drone cinematography and professional camera work—built for music videos, corporate visuals, and premium creative
          production.
        </p>
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <Card className="glass overflow-hidden rounded-3xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-display text-2xl tracking-tight">Cloud Project</div>
                <div className="mt-2 inline-flex items-center rounded-full border border-border/80 bg-background/10 px-3 py-1 text-xs text-muted-foreground">
                  Coming Soon
                </div>
              </div>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              Expect aerial storytelling, stabilized cinematic shots, and a production-ready workflow for artists and brands.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button variant="premium" size="lg">Book a Day</Button>
              <a href="/counseling">
                <Button variant="glass" size="lg">Talk to Us</Button>
              </a>
            </div>
          </CardContent>
        </Card>

        <Card className="glass overflow-hidden rounded-3xl">
          <CardContent className="p-6">
            <div className="font-display text-2xl tracking-tight">System Roadmap</div>
            <p className="mt-3 text-sm text-muted-foreground">
              Next: project gallery, case studies, and a request form with file uploads.
            </p>
            <div className="mt-6">
              <Button variant="glass">Notify Me</Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
