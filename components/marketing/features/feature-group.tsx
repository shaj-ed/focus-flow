import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/cn";

import type { FeatureGroupContent } from "./content";

type FeatureGroupProps = {
  group: FeatureGroupContent;
  children: ReactNode;
  reverse?: boolean;
};

/**
 * One stage of the loop. The time rail stays on the left at every width so the
 * page keeps a single spine; only the vignette and capability list swap sides.
 */
export function FeatureGroup({
  group,
  children,
  reverse = false,
}: FeatureGroupProps) {
  return (
    <Section
      id={group.id}
      aria-labelledby={`${group.id}-heading`}
      className="scroll-mt-20 border-t border-line"
    >
      <Container>
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-3">
            <div className="flex items-baseline gap-3">
              <p className="text-sm font-medium tabular-nums text-ink">
                {group.time}
              </p>
              <p className="text-eyebrow font-medium uppercase tracking-widest text-accent">
                {group.stage}
              </p>
            </div>
            <p className="mt-1 text-small text-ink-muted lg:mt-3">
              {group.note}
            </p>
          </div>

          <div className="lg:col-span-9">
            <h2
              id={`${group.id}-heading`}
              className="max-w-2xl text-balance font-display text-h2 font-normal text-ink"
            >
              {group.heading}
            </h2>
            <p className="mt-4 max-w-2xl text-pretty text-body-lg leading-relaxed text-ink-muted">
              {group.lead}
            </p>

            <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-2 lg:items-start lg:gap-12">
              <dl
                className={cn(
                  "divide-y divide-line border-y border-line",
                  reverse && "lg:order-2",
                )}
              >
                {group.capabilities.map((capability) => (
                  <div key={capability.name} className="py-4">
                    <dt className="font-medium text-ink">{capability.name}</dt>
                    <dd className="mt-1 text-pretty leading-relaxed text-ink-muted">
                      {capability.description}
                    </dd>
                  </div>
                ))}
              </dl>

              <div
                className={cn(
                  "w-full max-w-lg",
                  reverse ? "lg:order-1 lg:mr-auto" : "lg:ml-auto",
                )}
              >
                {children}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
