import { ArrowDown } from "lucide-react";

import { Container } from "@/components/ui/container";

import { featureGroups } from "./content";

/**
 * Anchor index for the three stages. Plain anchors, so the page still works
 * without JavaScript; the target sections carry their own scroll margin.
 */
export function SectionNav() {
  return (
    <nav aria-label="Sections on this page" className="border-t border-line">
      <Container>
        <ol className="grid sm:grid-cols-3">
          {featureGroups.map((group) => (
            <li
              key={group.id}
              className="border-b border-line last:border-b-0 sm:border-b-0 sm:border-l sm:pl-6 sm:first:border-l-0 sm:first:pl-0"
            >
              <a
                href={`#${group.id}`}
                className="group flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-4 sm:block sm:py-5"
              >
                <span className="flex items-baseline gap-3">
                  <span className="text-sm font-medium tabular-nums text-ink-muted">
                    {group.time}
                  </span>
                  <span className="font-medium text-ink underline decoration-control-border underline-offset-4 group-hover:text-brand-strong group-hover:decoration-brand-strong">
                    {group.stage}
                  </span>
                </span>
                <span className="flex items-baseline gap-2 sm:mt-2">
                  <span className="text-small text-ink-muted">{group.note}</span>
                  <ArrowDown
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-brand-strong"
                  />
                </span>
              </a>
            </li>
          ))}
        </ol>
      </Container>
    </nav>
  );
}
