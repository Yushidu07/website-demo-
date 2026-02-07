import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import logo from "@/assets/blackcloud-logo.png";
const Index = () => {
  const navigate = useNavigate();
  const [smokeIn, setSmokeIn] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setSmokeIn(false), 1800);
    return () => window.clearTimeout(t);
  }, []);
  const onVisit = () => {
    // cinematic transition out (right -> left) then route
    setSmokeIn(true);
    window.setTimeout(() => navigate("/home"), 700);
  };
  const subtitle = useMemo(() => "Powered by Yushi Graphics", []);
  return <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 ambient-spotlight" style={{}} />

      {/* SVG turbulence to add organic smoke distortion (CSS filter: url(#smokeFilter)) */}
      <svg aria-hidden className="pointer-events-none absolute h-0 w-0">
        <filter id="smokeFilter" x="-20%" y="-20%" width="140%" height="140%" filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="9" result="noise">
            <animate attributeName="baseFrequency" dur="2.2s" values="0.010;0.016;0.010" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="36" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      {/* Smoke Transition overlay */}
      <div aria-hidden className={"smoke-layer " + (smokeIn ? "" : "opacity-0 transition-opacity duration-700")}></div>

      <section className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-20">
        <div className="glass w-full max-w-xl rounded-3xl px-8 py-10 text-center shadow-glow animate-fade-in">
          <img alt="BlackCloud logo" className="mx-auto mb-6 h-28 w-28 select-none object-cover border-0" draggable={false} loading="eager" src="/lovable-uploads/c42cc834-36d5-438f-9a78-2ded828b47b4.png" />

          <h1 className="text-balance text-4xl font-display tracking-tight sm:text-5xl">BlackCloud</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button variant="hero" size="lg" onClick={onVisit}>
              Visit
            </Button>
            <Button variant="glass" size="lg" onClick={() => navigate("/about")}>
              About
            </Button>
          </div>
        </div>

        <p className="mt-10 max-w-xl text-center text-sm text-muted-foreground">
          Premium creative solutions in design, video, web development, and education—crafted with a high-contrast cinematic
          finish.
        </p>
      </section>
    </main>;
};
export default Index;