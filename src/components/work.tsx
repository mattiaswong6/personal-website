import { work } from "@/content/site";
import { Section } from "@/components/section";

/** Renders the `**...**` emphasis markers in bullets without injecting HTML. */
function Emphasize({ text }: { text: string }) {
  const parts = text.split("**");

  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <strong key={index} className="font-semibold text-foreground">
            {part}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export function Work() {
  return (
    <Section id="work" title="Work">
      <ul className="divide-y divide-border">
        {work.map((entry) => (
          <li
            key={`${entry.year}-${entry.role}`}
            className="py-8 first:pt-0 last:pb-0"
          >
            <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-x-6">
              <span className="pt-0.5 font-mono text-sm tabular-nums text-muted-foreground sm:pt-1">
                {entry.year}
              </span>

              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h3 className="text-base font-semibold tracking-tight text-foreground md:text-lg">
                    {entry.role}
                  </h3>
                  {entry.kind === "project" ? (
                    <span className="rounded-sm border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      Project
                    </span>
                  ) : null}
                </div>

                {entry.org ? (
                  <p className="mt-1 text-sm text-muted-foreground md:text-[0.9375rem]">
                    <span className="text-foreground/80">{entry.org}</span>
                    {entry.location ? ` · ${entry.location}` : null}
                  </p>
                ) : null}

                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  {entry.dates}
                </p>

                {entry.stack ? (
                  <p className="mt-2 font-mono text-[11px] text-muted-foreground sm:text-xs">
                    {entry.stack.join(" · ")}
                  </p>
                ) : null}

                <ul className="mt-3 max-w-[65ch] list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-foreground/90 marker:text-primary/70 md:text-[0.9375rem]">
                  {entry.bullets.map((bullet) => (
                    <li key={bullet}>
                      <Emphasize text={bullet} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
