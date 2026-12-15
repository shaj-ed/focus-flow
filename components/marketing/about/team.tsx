import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

import { team } from "./content";

const headingId = "team";

/**
 * Typographic portraits: initials set in the display face, then name, role,
 * and the line each person would actually say. No stock photography.
 */
export function Team() {
  return (
    <Section aria-labelledby={headingId} className="border-t border-line">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              id={headingId}
              eyebrow="Team"
              lead="Small on purpose. Everyone answers support mail at least one day a week, which is why the product does not ask you to learn it."
            >
              Four people, one loop.
            </SectionHeading>
          </div>

          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {team.map((person) => (
              <li key={person.name} className="border-t border-line pt-4">
                <span
                  aria-hidden="true"
                  className="block font-display text-5xl leading-none text-brand"
                >
                  {person.initials}
                </span>
                <h3 className="mt-3 text-h3 font-semibold text-ink">
                  {person.name}
                </h3>
                <p className="text-small text-ink-muted">{person.role}</p>
                <p className="mt-2 text-pretty text-small leading-relaxed text-ink-muted">
                  “{person.perspective}”
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
