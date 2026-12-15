import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

const facts = [
  {
    label: "Protected focus",
    value: "2h 30m",
    note: "median per person, per day",
  },
  {
    label: "Carried over",
    value: "38%",
    note: "fewer tasks left for tomorrow",
  },
  {
    label: "Status meetings",
    value: "1",
    note: "weekly review replaces the standing update",
  },
] as const;

export function Testimonial() {
  return (
    <Section className="border-y border-line bg-surface">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow="From the field">
              Less planning theater. More finished work.
            </SectionHeading>

            <blockquote className="mt-8 border-l-2 border-brand pl-5 sm:pl-6">
              <p className="max-w-2xl text-pretty font-display text-2xl leading-snug text-ink sm:text-3xl">
                “I stopped planning the day I wished for. FocusFlow shows me the
                day I actually have, and I get more of the right work done.”
              </p>
              <footer className="mt-4 text-sm text-ink-muted">
                <span className="font-medium text-ink">Maya Chen</span> ·
                Product design lead
              </footer>
            </blockquote>
          </div>

          <dl className="border-t border-line lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="border-t border-line py-5 first:border-t-0 first:pt-0"
              >
                <dt className="text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
                  {fact.label}
                </dt>
                <dd className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-2xl font-medium tabular-nums text-ink">
                    {fact.value}
                  </span>
                  <span className="text-sm text-ink-muted">{fact.note}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </Section>
  );
}
