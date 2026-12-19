import type * as React from "react";

import { cn } from "@/lib/utils";

type SectionProps = {
  id: string;
  title: string;
  children: React.ReactNode;
  className?: string;
};

/**
 * Page section: full-width hairline, 1440px container, 12-col grid.
 * The display title is the rail label at columns 1-3; content sits at 4-12
 * behind a 1px vertical hairline (the only "separator" in the system).
 */
export function Section({ id, title, children, className }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("border-t border-border", className)}
    >
      <div className="site-container py-10 md:py-14">
        <div className="section-grid">
          <h2
            id={`${id}-title`}
            className="display-section col-span-12 md:col-span-3"
          >
            {title}
          </h2>
          <div className="col-span-12 md:col-span-9 md:border-l md:border-border md:pl-6">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
