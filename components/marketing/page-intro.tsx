import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";

type PageIntroProps = {
  eyebrow: string;
  title: string;
  lead: ReactNode;
  children?: ReactNode;
  className?: string;
};

/**
 * The opening band shared by the inner pages: one display heading, a short
 * lead, and an optional slot for page-specific content below the copy.
 */
export function PageIntro({
  eyebrow,
  title,
  lead,
  children,
  className,
}: PageIntroProps) {
  return (
    <Section spacing="compact" className={className}>
      <Container>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-3 max-w-4xl text-balance font-display text-display font-normal text-ink">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-body-lg leading-relaxed text-ink-muted">
          {lead}
        </p>
        {children}
      </Container>
    </Section>
  );
}
