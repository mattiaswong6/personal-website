import { education, profile } from "@/content/site";
import { Section } from "@/components/section";

export function About() {
  return (
    <Section id="about" title="About">
      <p className="measure text-base leading-relaxed text-foreground md:text-lg md:leading-relaxed">
        {profile.summary}
      </p>
    </Section>
  );
}

export function Education() {
  return (
    <Section id="education" title="Education">
      <p className="text-base leading-relaxed">
        <span className="text-muted-foreground">{education.dates}</span>
        <span aria-hidden="true" className="text-muted-foreground">
          {" · "}
        </span>
        <span>UBC</span>
        <span aria-hidden="true" className="text-muted-foreground">
          {" · "}
        </span>
        <span>{education.degree}</span>
        <span aria-hidden="true" className="text-muted-foreground">
          {" · "}
        </span>
        <span className="text-muted-foreground">GPA {education.gpa}</span>
      </p>
    </Section>
  );
}
