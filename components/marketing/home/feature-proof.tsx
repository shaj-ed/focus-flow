import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";

import { CapacityVignette, FocusVignette } from "./vignettes";

type FeatureRowProps = {
  stage: string;
  title: string;
  lead: string;
  points: readonly string[];
  vignette: ReactNode;
  reverse?: boolean;
};

function FeatureRow({
  stage,
  title,
  lead,
  points,
  vignette,
  reverse = false,
}: FeatureRowProps) {
  return (
    <Section className="border-t border-line">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className={reverse ? "lg:order-2" : undefined}>
            <SectionHeading eyebrow={stage} lead={lead}>
              {title}
            </SectionHeading>
            <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-body text-ink-muted">
              {points.map((point) => (
                <li key={point} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-brand"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className={cn(
              "w-full max-w-lg",
              reverse ? "lg:order-1 lg:mr-auto" : "lg:ml-auto",
            )}
          >
            {vignette}
          </div>
        </div>
      </Container>
    </Section>
  );
}

export function FeatureProof() {
  return (
    <>
      <FeatureRow
        stage="01 / Plan"
        title="Plan against the day you actually have."
        lead="FocusFlow subtracts the fixed parts of your day before it asks you to commit. What is left is real: the hours, the work that fits, and the work that can wait."
        points={[
          "Calendar-aware blocks subtract meetings before you plan.",
          "A not-today list parks work without losing it.",
          "A finish time you can trust, not an aspirational one.",
        ]}
        vignette={<CapacityVignette />}
      />

      <FeatureRow
        stage="02 / Protect"
        title="Protect the hours that matter."
        lead="A plan only helps if the quiet hours survive. Start a session and FocusFlow holds the block, quiets the noise, and tells your team when you are unavailable."
        points={[
          "Focus sessions with a visible end.",
          "A notification shield for the length of the block.",
          "Shared team focus hours everyone can plan around.",
        ]}
        vignette={<FocusVignette />}
        reverse
      />
    </>
  );
}
