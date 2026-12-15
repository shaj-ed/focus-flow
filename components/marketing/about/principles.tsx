import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

import { principles } from "./content";

const headingId = "principles";

/**
 * A numbered list, not four cards: the index sits in the margin and the rule
 * between rows does the grouping, the way the rest of the site labels a loop.
 */
export function Principles() {
  return (
    <Section aria-labelledby={headingId} className="border-t border-line">
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              id={headingId}
              eyebrow="What we believe"
              lead="Four rules shape every decision, including the ones we get wrong. When two features conflict, the higher rule wins."
            >
              The rules we argue from.
            </SectionHeading>
          </div>

          <ol className="lg:col-span-8">
            {principles.map((principle) => (
              <li
                key={principle.index}
                className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-line py-5 first:border-t-0 first:pt-0 sm:grid-cols-[3rem_1fr] sm:gap-x-6"
              >
                <p
                  aria-hidden="true"
                  className="text-sm font-medium tabular-nums text-ink-muted"
                >
                  {principle.index}
                </p>
                <div>
                  <h3 className="text-h3 font-semibold text-ink">
                    {principle.title}
                  </h3>
                  <p className="mt-1 text-pretty leading-relaxed text-ink-muted">
                    {principle.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
