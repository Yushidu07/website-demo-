import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const grade6to11 = ["Mathematics", "Science", "English", "History", "Sinhala", "ICT"] as const;

type AcademicLink = {
  id: string;
  audience: "teachers" | "students" | "ncoe" | "guidance";
  link_key: string;
  label: string;
  url: string;
  delay_seconds: number;
  is_active: boolean;
  sort_order: number;
};

export default function AcademicHub() {
  const navigate = useNavigate();

  const links = useQuery({
    queryKey: ["academic_links"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("academic_links")
        .select("id,audience,link_key,label,url,delay_seconds,is_active,sort_order")
        .eq("is_active", true)
        .order("audience", { ascending: true })
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as AcademicLink[];
    },
  });

  const byAudience = useMemo(() => {
    const map: Record<string, AcademicLink[]> = { teachers: [], students: [], ncoe: [], guidance: [] };
    for (const l of links.data ?? []) map[l.audience]?.push(l);
    return map as Record<AcademicLink["audience"], AcademicLink[]>;
  }, [links.data]);

  const openLink = (audience: AcademicLink["audience"], linkKey: string) => {
    navigate(`/academic/go/${audience}/${linkKey}`);
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="animate-fade-in">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Academic Hub</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">Learning Portal</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Structured resources for teachers, students, trainees, and personalized guidance.
        </p>
      </section>

      <section className="mt-10">
        <Tabs defaultValue="teachers">
          <TabsList className="glass h-auto w-full justify-start gap-2 rounded-2xl p-2">
            <TabsTrigger value="teachers" className="rounded-xl">Teachers</TabsTrigger>
            <TabsTrigger value="students" className="rounded-xl">Students</TabsTrigger>
            <TabsTrigger value="ncoe" className="rounded-xl">NCOE Trainees</TabsTrigger>
            <TabsTrigger value="guidance" className="rounded-xl">Special Guidance</TabsTrigger>
          </TabsList>

          <TabsContent value="teachers" className="mt-6">
            <Card className="glass rounded-3xl">
              <CardContent className="p-6">
                <div className="font-display text-2xl tracking-tight">Teachers’ Toolkit</div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Access lesson plans, guideline books, and students’ notes (organized by subject and grade).
                </p>

                <div className="mt-6">
                  <Accordion type="single" collapsible>
                    <AccordionItem value="lp">
                      <AccordionTrigger>Lesson Plans</AccordionTrigger>
                      <AccordionContent>
                        <div className="text-sm text-muted-foreground">
                          Weekly and term plans, editable templates, and subject mapping.
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {byAudience.teachers
                            .filter((l) => l.link_key === "lesson-plans")
                            .map((l) => (
                              <Button key={l.id} variant="premium" size="sm" onClick={() => openLink("teachers", l.link_key)}>
                                Open Lesson Plans
                              </Button>
                            ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="gb">
                      <AccordionTrigger>Teacher Guideline Books</AccordionTrigger>
                      <AccordionContent>
                        <div className="text-sm text-muted-foreground">
                          Reference guides for content sequencing, assessment, and classroom strategy.
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {byAudience.teachers
                            .filter((l) => l.link_key === "teacher-guidelines")
                            .map((l) => (
                              <Button key={l.id} variant="glass" size="sm" onClick={() => openLink("teachers", l.link_key)}>
                                Open Guidelines
                              </Button>
                            ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="sn">
                      <AccordionTrigger>Students’ Notes</AccordionTrigger>
                      <AccordionContent>
                        <div className="text-sm text-muted-foreground">
                          Teacher-prepared summaries and classroom-ready handouts.
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {byAudience.teachers
                            .filter((l) => l.link_key === "student-notes")
                            .map((l) => (
                              <Button key={l.id} variant="glass" size="sm" onClick={() => openLink("teachers", l.link_key)}>
                                Open Notes
                              </Button>
                            ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="students" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="glass rounded-3xl">
                <CardContent className="p-6">
                  <div className="font-display text-2xl tracking-tight">Grade 6–11</div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Short notes, textbooks, study plans, and model & past papers.
                  </p>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {grade6to11.map((s) => {
                      const key = s.toLowerCase().replace(/\s+/g, "-");
                      return (
                        <button
                          key={s}
                          type="button"
                          className="group glass rounded-2xl px-4 py-3 text-left transition-[transform,box-shadow,background-color] duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-glow hover:bg-card/45"
                          onClick={() => openLink("students", key)}
                        >
                          <div className="text-sm font-medium">{s}</div>
                          <div className="text-xs text-muted-foreground">Notes • Textbooks • Plans</div>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="glass rounded-3xl">
                <CardContent className="p-6">
                  <div className="font-display text-2xl tracking-tight">Grade 12–13</div>
                  <p className="mt-2 text-sm text-muted-foreground">Coming Soon — focus on ICT and GIT.</p>
                  <div className="mt-5 grid gap-3">
                    {[
                      { label: "ICT", link_key: "ict" },
                      { label: "GIT", link_key: "git" },
                    ].map((s) => (
                      <div key={s.label} className="glass rounded-2xl px-4 py-3">
                        <div className="text-sm font-medium">{s.label}</div>
                        <div className="text-xs text-muted-foreground">Short notes • Textbooks • Study plans</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="ncoe" className="mt-6">
            <Card className="glass rounded-3xl">
              <CardContent className="p-6">
                <div className="font-display text-2xl tracking-tight">NCOE Trainees</div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Specialized short notes, textbooks, and study plans designed for trainees.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Short Notes", link_key: "short-notes" },
                    { label: "Textbooks", link_key: "textbooks" },
                    { label: "Study Plans", link_key: "study-plans" },
                  ].map((s) => (
                    <button
                      key={s.link_key}
                      type="button"
                      className="group glass rounded-2xl px-4 py-3 text-left transition-[transform,box-shadow,background-color] duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-glow hover:bg-card/45"
                      onClick={() => openLink("ncoe", s.link_key)}
                    >
                      <div className="text-sm font-medium">{s.label}</div>
                      <div className="text-xs text-muted-foreground">Structured & updated</div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="guidance" className="mt-6">
            <Card className="glass rounded-3xl">
              <CardContent className="p-6">
                <div className="font-display text-2xl tracking-tight">Special Guidance</div>
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                  Personalized guidance for students and teachers: planning, exam strategy, and subject support.
                </p>
                <div className="mt-6">
                  <a href="/counseling" className="text-sm underline underline-offset-4">
                    Continue to Counseling & Booking →
                  </a>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </section>
    </main>
  );
}

