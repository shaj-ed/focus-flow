import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";

import { comparisonColumns, comparisonRows } from "./content";

const headingId = "where-it-fits";

/**
 * A real table, not a grid of icons. Below `md` it scrolls inside a labeled,
 * focusable region so the row and column relationships survive a 320 px screen.
 */
export function Comparison() {
  return (
    <Section className="border-t border-line bg-surface-muted/40">
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              id={headingId}
              eyebrow="Where it fits"
              lead="FocusFlow plans the day and protects it. It is not a project suite, and it will not pretend a calendar is a plan. If you need a Gantt chart or a shared backlog, keep the tool you already have."
            >
              Honest about the edges.
            </SectionHeading>
          </div>

          <div className="min-w-0 lg:col-span-8">
            <p className="text-small text-ink-muted">
              FocusFlow compared with a task manager and a calendar.
              <span className="md:hidden">
                {" "}
                On a narrow screen, scroll the table sideways.
              </span>
            </p>
            <div
              role="region"
              aria-label="Comparison of FocusFlow with task managers and calendars"
              tabIndex={0}
              className="mt-2 overflow-x-auto rounded-card border border-line bg-surface"
            >
              <table className="w-full min-w-[34rem] border-collapse text-left text-small">
                <caption className="sr-only">
                  Comparison of FocusFlow with task managers and calendars
                </caption>
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className="px-4 py-3 font-medium text-ink">
                      What you need
                    </th>
                    {comparisonColumns.map((column) => (
                      <th
                        key={column}
                        scope="col"
                        className={cn(
                          "px-4 py-3 font-medium",
                          column === "FocusFlow"
                            ? "text-brand-strong"
                            : "text-ink-muted",
                        )}
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row) => (
                    <tr
                      key={row.need}
                      className="border-b border-line last:border-b-0"
                    >
                      <th scope="row" className="px-4 py-3 font-medium text-ink">
                        {row.need}
                      </th>
                      <td className="px-4 py-3 text-ink">{row.focusflow}</td>
                      <td className="px-4 py-3 text-ink-muted">
                        {row.taskManager}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{row.calendar}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
