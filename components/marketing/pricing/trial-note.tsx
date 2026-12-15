import { Container } from "@/components/ui/container";

const steps = [
  {
    day: "Day 1",
    label: "Trial starts",
    text: "Full Pro access from the first block. No card, no setup call, no import required.",
  },
  {
    day: "Day 10",
    label: "One reminder",
    text: "A single note in the app. No countdown timer and no seat counter.",
  },
  {
    day: "Day 14",
    label: "Your call",
    text: "Pick a plan, or keep working on Free. Projects and history are not deleted.",
  },
] as const;

/**
 * What the 14-day chip on the Pro card actually commits you to. It sits under
 * the grid so the trial terms are read in the same place as the prices.
 */
export function TrialNote() {
  return (
    <Container className="mt-10">
      <dl className="grid gap-4 border-t border-line pt-6 sm:grid-cols-3 sm:gap-6">
        {steps.map((step) => (
          <div
            key={step.day}
            className="sm:border-l sm:border-line sm:pl-6 sm:first:border-l-0 sm:first:pl-0"
          >
            <dt className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-sm font-medium tabular-nums text-ink">
                {step.day}
              </span>
              <span className="text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
                {step.label}
              </span>
            </dt>
            <dd className="mt-1 text-small leading-relaxed text-ink-muted">
              {step.text}
            </dd>
          </div>
        ))}
      </dl>
    </Container>
  );
}
