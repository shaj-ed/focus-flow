import { DayPlanPreview } from "@/components/marketing/home/day-plan-preview";
import { ButtonLink, buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";

export function Hero() {
  return (
    <Section spacing="compact">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5">
            <Eyebrow>Plan · Protect · Review</Eyebrow>
            <h1 className="mt-4 max-w-xl text-balance font-display text-display font-normal text-ink">
              Make room for the work that matters.
            </h1>
            <p className="mt-5 max-w-lg text-pretty text-body-lg leading-relaxed text-ink-muted">
              FocusFlow turns a task list into a realistic day. Plan against the
              hours you actually have, protect the blocks that need quiet, and
              review what the week really took.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <ButtonLink href="/pricing">Start free</ButtonLink>
              <a href="#how-it-works" className={buttonStyles("text")}>
                See how it works
              </a>
            </div>
            <p className="mt-4 text-small text-ink-muted">
              Free plan. 14-day Pro trial, no card.
            </p>
          </div>

          <div className="lg:col-span-7">
            <DayPlanPreview />
          </div>
        </div>
      </Container>
    </Section>
  );
}
