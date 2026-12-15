import { Plus } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { faqs } from "@/lib/pricing";

const headingId = "questions";

/**
 * Native disclosure rows: `<details>` and `<summary>` keep this working with
 * JavaScript disabled, and the plus mark rotates to a close mark when open.
 */
export function Faq() {
  return (
    <Section aria-labelledby={headingId} spacing="compact">
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              id={headingId}
              eyebrow="Questions"
              lead="Short answers to the five things people ask before they start. Every answer applies to all three plans unless it says otherwise. Most people begin on Free and move to Pro when calendar sync starts to matter. If your question is not here, the address at the bottom is real."
            >
              Before you choose.
            </SectionHeading>
          </div>

          <div className="lg:col-span-8">
            <div className="border-t border-line">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group border-b border-line py-4"
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-medium text-ink [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <Plus
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="mt-1 h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-45"
                    />
                  </summary>
                  <p className="mt-2 max-w-2xl text-pretty leading-relaxed text-ink-muted">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
