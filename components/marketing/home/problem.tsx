import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

const problems = [
  {
    title: "Infinite lists",
    copy: "A list can hold everything, so it never tells you what fits today. The backlog grows and the morning still starts without a shape.",
  },
  {
    title: "Crowded calendars",
    copy: "Meetings arrive before the work does. By the time you sit down, the best hours are already spoken for.",
  },
  {
    title: "Fragmented attention",
    copy: "Every switch costs a few minutes. Ten small interruptions turn two hours of focus into forty minutes of real work.",
  },
] as const;

export function Problem() {
  return (
    <Section className="border-y border-line bg-surface-muted/40">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="The problem"
              lead="Most tools help you collect work. Few help you decide what fits."
            >
              A longer list does not make a better day.
            </SectionHeading>
          </div>

          <ol className="divide-y divide-line border-y border-line lg:col-span-8">
            {problems.map((problem, index) => (
              <li
                key={problem.title}
                className="grid gap-2 py-5 sm:grid-cols-[2.5rem_1fr] sm:gap-4"
              >
                <span className="text-small font-medium tabular-nums text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-body-lg font-semibold text-ink">
                    {problem.title}
                  </h3>
                  <p className="mt-1 max-w-prose text-pretty text-ink-muted leading-relaxed">
                    {problem.copy}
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
