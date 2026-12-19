import { ArrowUpRight } from "lucide-react";

import { footerYear, profile } from "@/content/site";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/section";

export function Contact() {
  return (
    <Section id="contact" title="Contact">
      <p className="measure text-base leading-relaxed text-muted-foreground md:text-lg">
        Find me on GitHub and LinkedIn.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild variant="outline" size="lg">
          <a href={profile.github} target="_blank" rel="noopener noreferrer">
            GitHub
            <span className="sr-only"> (opens in a new tab)</span>
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </Button>

        <Button asChild variant="outline" size="lg">
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
            <span className="sr-only"> (opens in a new tab)</span>
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </Button>
      </div>
    </Section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="site-container flex flex-wrap items-center justify-between gap-2 py-6 text-xs text-muted-foreground">
        <span>© {footerYear} {profile.name}</span>
        <span>{profile.location}</span>
      </div>
    </footer>
  );
}
