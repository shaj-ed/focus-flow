import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

import { connections } from "./content";

/**
 * Generic connection categories. No vendor names and no partner logos, so the
 * page cannot imply an integration that does not exist.
 */
export function Connections() {
  return (
    <Section spacing="compact" className="border-t border-line">
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Connections"
              lead="Three ways work moves between FocusFlow and the tools around it. No logo wall: these are categories, not partners."
            >
              Connection types, not a partner wall.
            </SectionHeading>
          </div>

          <div className="lg:col-span-8">
            <dl className="divide-y divide-line border-y border-line">
              {connections.map((connection) => (
                <div
                  key={connection.category}
                  className="grid gap-2 py-5 sm:grid-cols-[8rem_1fr_auto] sm:items-baseline sm:gap-6"
                >
                  <dt className="font-medium text-ink">{connection.category}</dt>
                  <dd className="text-pretty leading-relaxed text-ink-muted">
                    {connection.description}
                  </dd>
                  <dd className="justify-self-start whitespace-nowrap rounded-full border border-line bg-surface px-2.5 py-0.5 text-eyebrow font-medium uppercase tracking-widest text-ink-muted sm:justify-self-end">
                    {connection.availability}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-small text-ink-muted">
              Categories only. FocusFlow does not display partner logos or claim
              an integration it has not built. Calendar sync changes the plan;
              task import and status change what arrives.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
