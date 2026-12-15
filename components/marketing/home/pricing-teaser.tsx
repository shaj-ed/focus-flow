import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

export function PricingTeaser() {
  return (
    <Section spacing="compact" className="bg-surface-muted/50">
      <Container>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <SectionHeading eyebrow="Pricing">
              A free plan that is actually usable.
            </SectionHeading>
            <p className="mt-4 max-w-2xl text-pretty text-body-lg leading-relaxed text-ink-muted">
              One workspace, three active projects, and a week of history. Pro
              adds calendar sync, focus insights, and a year of history for $12
              a month, or $9 with annual billing.
            </p>
          </div>

          <div className="lg:col-span-4 lg:justify-self-end">
            <ButtonLink href="/pricing" className="w-full sm:w-auto">
              Compare plans
            </ButtonLink>
          </div>
        </div>
      </Container>
    </Section>
  );
}
