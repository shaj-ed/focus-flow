import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ClosingCta } from "@/components/marketing/closing-cta";
import { Comparison } from "@/components/marketing/features/comparison";
import { Connections } from "@/components/marketing/features/connections";
import {
  featureGroups,
  type FeatureGroupId,
} from "@/components/marketing/features/content";
import { FeatureGroup } from "@/components/marketing/features/feature-group";
import { SectionNav } from "@/components/marketing/features/section-nav";
import {
  PlanVignette,
  ProtectVignette,
  ReviewVignette,
} from "@/components/marketing/features/vignettes";
import { PageIntro } from "@/components/marketing/page-intro";
import { ButtonLink } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Features",
  description:
    "Capacity-aware planning, protected focus sessions, and an honest weekly review — how the three stages work together, where FocusFlow fits, and what it does not replace.",
  path: "/features",
});

const vignettes: Record<FeatureGroupId, ReactNode> = {
  plan: <PlanVignette />,
  protect: <ProtectVignette />,
  review: <ReviewVignette />,
};

export default function FeaturesPage() {
  return (
    <>
      <PageIntro
        eyebrow="The three stages"
        title="Plan the hours. Protect the block. Review the week."
        lead="FocusFlow is one system with three stages: decide what fits, keep the quiet hour, and read the week honestly. This page shows how each stage works, and where it stops. No stage is a one-time setup; the loop repeats every working day."
      />

      <SectionNav />

      {featureGroups.map((group, index) => (
        <FeatureGroup
          key={group.id}
          group={group}
          reverse={index % 2 === 1}
        >
          {vignettes[group.id]}
        </FeatureGroup>
      ))}

      <Comparison />
      <Connections />

      <ClosingCta
        eyebrow="Start with one stage"
        title="Try the loop on your own week."
        lead="The free plan covers planning and protection, with a 14-day Pro trial if you want calendar sync. No card, no onboarding call."
        actions={<ButtonLink href="/pricing">Start free</ButtonLink>}
      />
    </>
  );
}
