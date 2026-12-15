import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

const steps = [
  {
    time: "08:30",
    stage: "Plan",
    title: "Decide what fits",
    outcome: "A plan you can finish.",
    copy: "Pull in the work that matters, check the hours you actually have, and leave room for the day's interruptions.",
  },
  {
    time: "11:00",
    stage: "Protect",
    title: "Keep the quiet",
    outcome: "Two hours of real focus.",
    copy: "Start a focus session. Notifications pause, the block holds, and your team can see when you are heads-down.",
  },
  {
    time: "16:30",
    stage: "Review",
    title: "Close the loop",
    outcome: "Estimated 9h · actual 9h 35m.",
    copy: "Compare the plan with the week, keep one lesson, and carry it into tomorrow instead of starting from zero.",
  },
] as const;

export function Workflow() {
  return (
    <Section id="how-it-works" spacing="roomy" className="scroll-mt-20">
      <Container>
        <SectionHeading
          eyebrow="How it works"
          lead="FocusFlow is built around a loop, not a feed. Plan the day, protect the work, then review what actually happened."
        >
          Three moves, one calmer day.
        </SectionHeading>

        <ol className="mt-10 divide-y divide-line border-y border-line">
          {steps.map((step) => (
            <li
              key={step.time}
              className="grid gap-3 py-6 md:grid-cols-[8rem_1fr] md:gap-6 lg:grid-cols-[10rem_1.1fr_1.4fr] lg:items-start lg:gap-8 lg:py-8"
            >
              <div>
                <p className="text-sm font-medium tabular-nums text-ink">
                  {step.time}
                </p>
                <p className="mt-1 text-eyebrow font-medium uppercase tracking-widest text-accent">
                  {step.stage}
                </p>
              </div>

              <div>
                <h3 className="text-h3 font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-small font-medium text-brand-strong">
                  {step.outcome}
                </p>
              </div>

              <p className="max-w-prose text-ink-muted leading-relaxed md:col-start-2 lg:col-start-3">
                {step.copy}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
