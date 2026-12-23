import type { Metadata } from "next";

import { Principles } from "@/components/marketing/about/principles";
import { Story } from "@/components/marketing/about/story";
import { Team } from "@/components/marketing/about/team";
import { Working } from "@/components/marketing/about/working";
import { ClosingCta } from "@/components/marketing/closing-cta";
import { PageIntro } from "@/components/marketing/page-intro";
import { ButtonLink, buttonStyles } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Why FocusFlow exists: attention is a design problem, not a discipline problem. Read the four principles, the timeline from a 2021 spreadsheet to today, and the four people behind the loop.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageIntro
        eyebrow="About"
        title="A work tool should return more attention than it takes."
        lead="Attention is not a willpower problem; it is a design problem. Software that opens loops faster than you can close them will win against discipline. FocusFlow is our attempt at the opposite: one plan, one protected hour, one honest review."
      />

      <Principles />
      <Story />
      <Team />
      <Working />

      <ClosingCta
        eyebrow="Next"
        title="See how FocusFlow works, or just say hello."
        lead="The three stages are on one page, and the person who reads the support inbox will answer you."
        actions={
          <>
            <ButtonLink href="/features">See how it works</ButtonLink>
            <a
              href={`mailto:${site.email}`}
              className={buttonStyles("secondary")}
            >
              Say hello
            </a>
          </>
        }
      />
    </>
  );
}
