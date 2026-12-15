import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/cn";

type ClosingCtaProps = {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  actions: ReactNode;
  className?: string;
};

/**
 * Shared closing band. Each page supplies its own copy and actions so the
 * structure stays consistent without duplicating the layout.
 */
export function ClosingCta({
  eyebrow = "Start here",
  title,
  lead,
  actions,
  className,
}: ClosingCtaProps) {
  return (
    <Section
      spacing="roomy"
      className={cn("border-t border-line", className)}
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="mt-3 max-w-3xl text-balance font-display text-h2 font-normal text-ink">
              {title}
            </h2>
            {lead ? (
              <p className="mt-4 max-w-2xl text-pretty text-body-lg leading-relaxed text-ink-muted">
                {lead}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
            {actions}
          </div>
        </div>
      </Container>
    </Section>
  );
}
