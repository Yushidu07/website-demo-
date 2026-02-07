import { NavLink } from "@/components/NavLink";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", to: "/home" },
  { label: "Services", to: "/services" },
  { label: "Cloud Projects", to: "/cloud-projects" },
  { label: "Academic Hub", to: "/academic-hub" },
  { label: "Counseling", to: "/counseling" },
  { label: "About", to: "/about" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/35 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-6 py-4">
        <div className="min-w-0">
          <div className="font-display text-lg tracking-tight">BlackCloud Group</div>
          <div className="text-xs text-muted-foreground">Yushi Graphics</div>
        </div>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "rounded-full px-3 py-2 text-sm text-muted-foreground transition hover:bg-primary/5 hover:text-foreground",
              )}
              activeClassName="bg-primary/8 text-foreground"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="#get-started" className="hidden sm:block">
            <Button variant="hero">Get Started</Button>
          </a>
          <a href="/" className="hidden sm:block">
            <Button variant="glass">Intro</Button>
          </a>
        </div>
      </div>

      {/* Compact nav for small screens */}
      <div className="mx-auto w-full max-w-7xl overflow-x-auto px-6 pb-3 lg:hidden">
        <div className="flex w-max items-center gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="rounded-full border border-border/70 bg-background/10 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur"
              activeClassName="bg-primary/8 text-foreground"
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </header>
  );
}
