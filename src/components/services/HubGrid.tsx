import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type HubCard = {
  slug: string;
  title: string;
  description?: string;
  image: string;
  badge?: string;
};

export function HubGrid({
  eyebrow,
  title,
  subtitle,
  columnsClass,
  cards,
  onCardClick,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  columnsClass: string;
  cards: HubCard[];
  onCardClick: (card: HubCard) => void;
}) {
  const items = useMemo(() => cards, [cards]);

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="animate-fade-in">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{eyebrow}</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          <span className="bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">{title}</span>
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">{subtitle}</p>
      </section>

      <section className={cn("mt-10 grid gap-6", columnsClass)}>
        {items.map((card, idx) => (
          <button
            key={card.slug}
            type="button"
            onClick={() => onCardClick(card)}
            className="text-left"
            style={{ animationDelay: `${idx * 70}ms` }}
          >
            <Card
              className={
                "group glass overflow-hidden rounded-3xl p-0 " +
                "transition-[transform,box-shadow] duration-300 ease-in-out will-change-transform " +
                "hover:-translate-y-0.5 hover:shadow-glow motion-reduce:transition-none"
              }
            >
              <div className="relative h-40 sm:h-44">
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover opacity-80 transition-opacity duration-300 group-hover:opacity-95"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/30 to-transparent" />
              </div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-display text-xl tracking-tight sm:text-2xl">{card.title}</div>
                    {card.badge ? (
                      <div className="mt-2 inline-flex rounded-full border border-border/70 bg-background/10 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
                        {card.badge}
                      </div>
                    ) : null}
                    {card.description ? (
                      <p className="mt-3 text-sm text-muted-foreground">{card.description}</p>
                    ) : null}
                  </div>
                  <div className="glass inline-flex h-10 w-10 items-center justify-center rounded-2xl shadow-glow transition-transform duration-300 group-hover:scale-[1.06]">
                    <span className="text-sm text-muted-foreground">↳</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </button>
        ))}
      </section>
    </main>
  );
}
