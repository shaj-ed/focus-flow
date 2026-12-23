import type { Metadata } from "next";

import { ClosingCta } from "@/components/marketing/closing-cta";
import { PageIntro } from "@/components/marketing/page-intro";
import { BillingToggle } from "@/components/marketing/pricing/billing-toggle";
import { ComparisonTable } from "@/components/marketing/pricing/comparison-table";
import { Faq } from "@/components/marketing/pricing/faq";
import { PlanGrid } from "@/components/marketing/pricing/plan-grid";
import { TrialNote } from "@/components/marketing/pricing/trial-note";
import { ButtonLink, buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description:
    "Free, Pro, and Team plans for planning a realistic day. Start a 14-day Pro trial without a card, compare every row, and save 25% with annual billing.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <>
      <PageIntro
        eyebrow="Pricing"
        title="Start free. Pay when the week gets real."
        lead="Start with a 14-day Pro trial. No card required. Annual billing saves 25%, and the free plan keeps the whole loop rather than a demo of it."
      >
        <p className="mt-4 max-w-2xl text-small text-ink-muted">
          Prices are USD per user, per month, excluding tax. Annual plans show
          the monthly equivalent and are charged once for the year. The price on
          the card is the price you pay.
        </p>
      </PageIntro>

      <Section aria-labelledby="plans-heading" className="border-t border-line">
        <Container>
          <SectionHeading
            id="plans-heading"
            eyebrow="Three plans"
            lead="Every plan runs the same loop: plan against your capacity, protect the blocks, review the week. The plans differ in how much history you keep, how many projects stay active, and whether a team plans together. Switch the billing period to see the annual rate and the yearly total on each card."
          >
            One loop, three sizes.
          </SectionHeading>
        </Container>

        <BillingToggle
          monthly={<PlanGrid period="monthly" />}
          annual={<PlanGrid period="annual" />}
        />

        <TrialNote />
      </Section>

      <ComparisonTable />
      <Faq />

      <ClosingCta
        eyebrow="Still deciding"
        title="Not sure which plan? Talk to us."
        lead="Tell us how your week actually runs. We will say whether FocusFlow fits and which plan to start on, or point you to something better suited. A reply usually takes one working day, and we will not add you to a mailing list."
        actions={
          <>
            <a
              href={`mailto:${site.email}`}
              className={buttonStyles("primary")}
            >
              Email us
            </a>
            <ButtonLink href="/features" variant="secondary">
              See how it works
            </ButtonLink>
          </>
        }
      />
    </>
  );
}
