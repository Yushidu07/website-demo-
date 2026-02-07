import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const timeSlots = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

export default function Counseling() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState<string>(timeSlots[0]);

  const message = useMemo(() => {
    const when = date ? `${format(date, "PPP")} at ${time}` : "(select date/time)";
    return `Hello BlackCloud, I would like to request a counseling / guidance booking on ${when}.`;
  }, [date, time]);

  const waHref = useMemo(() => {
    const encoded = encodeURIComponent(message);
    return `https://wa.me/94707075501?text=${encoded}`;
  }, [message]);

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="animate-fade-in">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Counseling & Guiding</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">Book a Session</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Dedicated support for students, couples, and anyone facing depression or personal challenges.
        </p>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-3">
        <Card className="glass rounded-3xl lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="font-display text-2xl tracking-tight">Select date & time</div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Calm, private, and supportive—choose a slot and send a WhatsApp request.
                </p>
              </div>

              <div className="w-full max-w-xs">
                <Select value={time} onValueChange={setTime}>
                  <SelectTrigger className="glass">
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-6 glass inline-block rounded-2xl p-1">
              <Calendar mode="single" selected={date} onSelect={setDate} className="p-3" />
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-muted-foreground">
                <span className="text-foreground">Selected:</span> {date ? format(date, "PPP") : "—"} • {time}
              </div>
              <a href={waHref} target="_blank" rel="noreferrer" className="sm:ml-auto">
                <Button variant="hero" size="lg" className="w-full sm:w-auto">Request via WhatsApp</Button>
              </a>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">WhatsApp: +94 707075501</p>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card className="glass rounded-3xl">
            <CardContent className="p-6">
              <div className="font-display text-2xl tracking-tight">Extra Classes</div>
              <p className="mt-2 text-sm text-muted-foreground">Focused learning sessions for:</p>
              <div className="mt-5 grid gap-3">
                {["ICT", "Science", "Mathematics"].map((s) => (
                  <div key={s} className="glass rounded-2xl px-4 py-3">
                    <div className="text-sm font-medium">{s}</div>
                    <div className="text-xs text-muted-foreground">Targeted support & plans</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass rounded-3xl">
            <CardContent className="p-6">
              <div className="font-display text-2xl tracking-tight">Quick note</div>
              <p className="mt-2 text-sm text-muted-foreground">
                This is a request system (not instant confirmation). We’ll reply on WhatsApp to confirm availability.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
