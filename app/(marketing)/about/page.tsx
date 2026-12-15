import type { Metadata } from "next";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why we build FocusFlow: attention is a design problem, and a calmer, more honest plan beats a longer list. Meet the team and read how we work.",
};

export default function AboutPage() {
  return (
    <Section spacing="roomy">
      <Container>
        <h1 className="max-w-4xl text-balance font-display text-display font-normal text-ink">
          About
        </h1>
      </Container>
    </Section>
  );
}
