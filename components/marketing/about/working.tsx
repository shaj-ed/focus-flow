import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

import { workingNotes } from "./content";

const headingId = "how-we-work";

/**
 * Three habits, written as term and definition rows so they stay short. The
 * note underneath answers the investor question without an investor section.
 */
export function Working() {
  return (
    <Section
      aria-labelledby={headingId}
      spacing="compact"
      className="border-t border-line"
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              id={headingId}
              eyebrow="How we work"
              lead="Nothing unusual, kept deliberately: we would rather be predictable than busy."
            >
              Three habits, kept deliberately.
            </SectionHeading>
          </div>

          <div className="lg:col-span-8">
            <dl className="divide-y divide-line border-y border-line">
              {workingNotes.map((note) => (
                <div
                  key={note.label}
                  className="grid gap-2 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6"
                >
                  <dt className="font-medium text-ink">{note.label}</dt>
                  <dd className="text-pretty leading-relaxed text-ink-muted">
                    {note.body}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-4 max-w-2xl text-small leading-relaxed text-ink-muted">
              We are not hiring right now, and we do not take outside
              investment. If either changes, this page will say so before
              anywhere else.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
