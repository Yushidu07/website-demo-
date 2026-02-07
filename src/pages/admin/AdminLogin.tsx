import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      if (session?.user) navigate("/admin", { replace: true });
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) navigate("/admin", { replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const submit = async () => {
    setError(null);

    const fixedEmail = "yushidusathsara2001@gmail.com";
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      setError("Please enter a valid email and an 8+ character password.");
      return;
    }
    if (email.trim().toLowerCase() !== fixedEmail) {
      setError(`This admin portal only allows: ${fixedEmail}`);
      return;
    }

    setLoading(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      navigate("/admin", { replace: true });
    } catch (e: any) {
      setError(e.message ?? "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="animate-fade-in">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Admin</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">Admin Login</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Secure access for content management. First login can bootstrap the initial admin.
        </p>
      </section>

      <section className="mt-10 max-w-lg">
        <Card className="glass rounded-3xl">
          <CardContent className="p-6">
            <div className="font-display text-lg tracking-tight">Restricted Admin Access</div>
            <p className="mt-2 text-sm text-muted-foreground">
              Login is limited to <span className="text-foreground">yushidusathsara2001@gmail.com</span>.
            </p>

            <div className="mt-6 grid gap-3">
              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (8+ chars)"
                type="password"
              />
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <Button variant="premium" onClick={submit} disabled={loading}>
                {loading ? "Please wait…" : "Log in"}
              </Button>
              <p className="text-xs text-muted-foreground">
                Sign-ups are disabled. If you need to change the admin email later, tell me and I’ll update the allowlist.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
