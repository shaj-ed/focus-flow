import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

import { timeline } from "./content";

const headingId = "story";

/**
 * The story is a dated record, not a founding myth. The year stays in a fixed
 * left column so the entries read as a timeline at every width.
 */
export function Story() {
  return (
    <Section
      aria-labelledby={headingId}
      className="border-t border-line bg-surface-muted/40"
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              id={headingId}
              eyebrow="Story"
              lead="No founding myth: a prototype, a private beta, and four years of keeping one loop small enough to finish."
            >
              From a spreadsheet to a loop.
            </SectionHeading>
          </div>

          <div className="lg:col-span-8">
            <dl>
              {timeline.map((milestone) => (
                <div
                  key={milestone.year}
                  className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-t border-line py-5 first:border-t-0 first:pt-0 sm:grid-cols-[5rem_1fr] sm:gap-x-6"
                >
                  <dt className="text-sm font-medium tabular-nums text-ink">
                    {milestone.year}
                  </dt>
                  <dd>
                    <p className="font-medium text-ink">{milestone.title}</p>
                    <p className="mt-1 text-pretty leading-relaxed text-ink-muted">
                      {milestone.body}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 max-w-2xl border-t border-line pt-4 text-small leading-relaxed text-ink-muted">
              The timeline is short on purpose. A year gets added when we ship
              something people keep using, not when we announce something.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
