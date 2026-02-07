import { Facebook, Instagram, MessageCircle } from "lucide-react";
import { SiteFooterStats } from "@/components/footer/SiteFooterStats";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-background/20 backdrop-blur">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3">
        <div>
          <div className="font-display text-lg tracking-tight">BlackCloud</div>
          <p className="mt-2 text-sm text-muted-foreground">
            A collaborative project by a team of experts in Education and Graphics, aimed at empowering students,
            teachers, and entrepreneurs.
          </p>
        </div>

        <div>
          <div className="text-sm font-medium">Contact</div>
          <div className="mt-3 space-y-2 text-sm text-muted-foreground">
            <p>
              <span className="text-foreground">Phone:</span> +94 707075501
            </p>
            <p>
              <span className="text-foreground">Email:</span> Yushidusathsara0625@outlook.com
            </p>
            <a
              href="/admin/login"
              className="mt-4 inline-flex text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              Admin Login
            </a>
          </div>
        </div>

        <div>
          <div className="text-sm font-medium">Social</div>
          <div className="mt-3 flex items-center gap-3">
            <a
              className="glass inline-flex h-10 w-10 items-center justify-center rounded-full"
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              className="glass inline-flex h-10 w-10 items-center justify-center rounded-full"
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram (Yushidu Sathsara)"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              className="glass inline-flex h-10 w-10 items-center justify-center rounded-full"
              href="https://wa.me/94707075501"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">© {new Date().getFullYear()} BlackCloud Group</p>
        </div>
      </div>

      <SiteFooterStats />
    </footer>
  );
}

