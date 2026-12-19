import { skills } from "@/content/site";
import { Section } from "@/components/section";

export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <dl className="divide-y divide-border">
        {skills.map((group) => (
          <div
            key={group.label}
            className="grid grid-cols-1 gap-x-6 gap-y-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)]"
          >
            <dt className="text-sm font-medium text-foreground">
              {group.label}
            </dt>
            <dd className="text-sm leading-relaxed text-muted-foreground">
              {group.items.join(", ")}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
