import Link from "next/link";

import { nav, profile } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="site-container flex h-14 items-center justify-between">
        <Link
          href="#top"
          className="text-sm font-semibold tracking-tight transition-colors hover:text-primary"
        >
          {profile.name}
        </Link>

        <nav aria-label="Primary">
          <ul className="flex items-center gap-4 sm:gap-6">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
