import type { Metadata } from "next";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Capacity-aware day planning, protected focus hours, and an honest weekly review. See how the three stages of FocusFlow fit together.",
};

export default function FeaturesPage() {
  return (
    <Section spacing="roomy">
      <Container>
        <h1 className="max-w-4xl text-balance font-display text-display font-normal text-ink">
          Features
        </h1>
      </Container>
    </Section>
  );
}
