import type { Metadata } from "next";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Free, Pro, and Team plans for planning a realistic day. Compare what each plan includes, start a 14-day Pro trial, and save 25% with annual billing.",
};

export default function PricingPage() {
  return (
    <Section spacing="roomy">
      <Container>
        <h1 className="max-w-4xl text-balance font-display text-display font-normal text-ink">
          Pricing
        </h1>
      </Container>
    </Section>
  );
}
