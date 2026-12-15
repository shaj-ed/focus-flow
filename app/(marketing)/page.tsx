import { ClosingCta } from "@/components/marketing/closing-cta";
import { FeatureProof } from "@/components/marketing/home/feature-proof";
import { Hero } from "@/components/marketing/home/hero";
import { PricingTeaser } from "@/components/marketing/home/pricing-teaser";
import { Problem } from "@/components/marketing/home/problem";
import { Testimonial } from "@/components/marketing/home/testimonial";
import { Workflow } from "@/components/marketing/home/workflow";
import { ButtonLink } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Problem />
      <Workflow />
      <FeatureProof />
      <Testimonial />
      <PricingTeaser />
      <ClosingCta
        eyebrow="Tomorrow, 08:30"
        title="Give tomorrow a shape."
        lead="One honest plan is enough to see the difference. Start with the hours you have."
        actions={<ButtonLink href="/pricing">Start free</ButtonLink>}
      />
    </>
  );
}
