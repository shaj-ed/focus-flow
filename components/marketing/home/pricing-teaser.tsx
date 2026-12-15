import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { plans } from "@/lib/pricing";

/** Joins values the way the rest of the copy writes a row of items. */
function sentenceList(items: readonly string[]) {
  const last = items[items.length - 1];
  if (!last) return "";

  return items.length === 1
    ? last
    : `${items.slice(0, -1).join(", ")}, and ${last}`;
}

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
              Free gives you {sentenceList(plans.free.limits)}. Pro adds
              calendar sync, focus insights, and a year of history for $
              {plans.pro.monthly} a month, or ${plans.pro.annual} with annual
              billing.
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

