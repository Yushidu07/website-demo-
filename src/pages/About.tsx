import { Card, CardContent } from "@/components/ui/card";
import profile from "@/assets/profile-yushi.jpg";
export default function About() {
  return <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="animate-fade-in">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">About</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">About BlackCloud</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          A premium, mission-driven studio blending creative production with education-first clarity.
        </p>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card className="glass rounded-3xl">
          <CardContent className="p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <img src={profile} alt="Profile photo" className="h-20 w-20 aspect-square rounded-full border border-border/70 object-cover" loading="lazy" />
              <div className="min-w-0">
                <div className="font-display text-2xl tracking-tight">Yushidu Sathsara Dhanapala</div>
                <div className="mt-1 text-sm text-muted-foreground">Professional Creator • ICT Teacher • Trusted Service Provider</div>
                <div className="mt-2 text-xs text-muted-foreground">
                  Detail-focused delivery, clear communication, and a premium finish—every time.
                </div>
              </div>
            </div>

            <p className="mt-5 text-sm text-muted-foreground">
              I blend modern design craft with education-first structure—so every deliverable feels premium and performs in
              the real world.
            </p>
          </CardContent>
        </Card>

        <Card className="glass rounded-3xl">
          <CardContent className="p-6">
            <div className="font-display text-2xl tracking-tight">BlackCloud Group</div>
            <p className="mt-3 text-sm text-muted-foreground">
              A collaborative project by a team of experts in Education and Graphics, aimed at empowering students,
              teachers, and entrepreneurs.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {["Education", "Graphics", "Entrepreneurs"].map(s => <div key={s} className="glass rounded-2xl px-4 py-3 transition-transform duration-300 hover:-translate-y-0.5">
                  <div className="text-sm font-medium">{s}</div>
                  <div className="text-xs text-muted-foreground">Empower & grow</div>
                </div>)}
            </div>
          </CardContent>
        </Card>
      </section>
    </main>;
}