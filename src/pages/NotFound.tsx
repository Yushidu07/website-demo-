import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 ambient-spotlight" />
      <section className="relative mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 text-center">
        <div className="glass w-full rounded-3xl px-8 py-10 shadow-elev">
          <h1 className="font-display text-6xl tracking-tight">404</h1>
          <p className="mt-3 text-muted-foreground">Oops—this page doesn’t exist.</p>
          <div className="mt-8">
            <a href="/home">
              <Button variant="hero" size="lg">Return to Home</Button>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};

export default NotFound;
