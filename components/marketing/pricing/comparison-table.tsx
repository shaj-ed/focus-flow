import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";
import { comparisonGroups } from "@/lib/pricing";

const headingId = "compare";

const proColumn = "bg-brand-soft/40";
const notIncluded = "Not included";

/**
 * Grouped rows on a real table. The Pro column carries a light tint so the
 * eye can follow it across four groups; the region scrolls on narrow screens
 * and is labelled, so the cue is available to assistive tech too.
 */
export function ComparisonTable() {
  return (
    <Section
      aria-labelledby={headingId}
      className="border-t border-line bg-surface-muted/40"
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading
              id={headingId}
              eyebrow="Every row"
              lead="The loop is on every plan. What changes is how much history you keep, how many projects you can run, and whether a team shares its focus hours. One price per person, with no usage meters and no fee per connection type."
            >
              Compare every row.
            </SectionHeading>
          </div>

          <div className="min-w-0 lg:col-span-8">
            <p className="text-small text-ink-muted">
              Prices are per user, per month. Adding a seat changes the total,
              never the rate.
              <span className="md:hidden">
                {" "}
                On a narrow screen, scroll the table sideways.
              </span>
            </p>
            <div
              role="region"
              aria-label="What each FocusFlow plan includes"
              tabIndex={0}
              className="mt-2 overflow-x-auto rounded-card border border-line bg-surface"
            >
              <table className="w-full min-w-[34rem] border-collapse text-left text-small">
                <caption className="sr-only">
                  What each FocusFlow plan includes, by group
                </caption>
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className="px-4 py-3 font-medium text-ink">
                      Feature
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium text-ink">
                      Free
                    </th>
                    <th
                      scope="col"
                      className={cn(
                        "px-4 py-3 font-medium text-brand-strong",
                        proColumn,
                      )}
                    >
                      Pro
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium text-ink">
                      Team
                    </th>
                  </tr>
                </thead>
                {comparisonGroups.map((group) => (
                  <tbody
                    key={group.title}
                    className="border-b border-line last:border-b-0"
                  >
                    <tr>
                      <th
                        scope="colgroup"
                        colSpan={4}
                        className="bg-surface-muted/60 px-4 py-2 text-eyebrow font-medium uppercase tracking-widest text-ink-muted"
                      >
                        {group.title}
                      </th>
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row.feature} className="border-t border-line">
                        <th
                          scope="row"
                          className="px-4 py-3 font-normal text-ink"
                        >
                          {row.feature}
                        </th>
                        {[row.free, row.pro, row.team].map((value, index) => (
                          <td
                            key={`${row.feature}-${index}`}
                            className={cn(
                              "px-4 py-3",
                              index === 1 ? proColumn : undefined,
                              value === notIncluded
                                ? "text-ink-muted"
                                : "text-ink",
                            )}
                          >
                            {value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
            <p className="mt-3 max-w-2xl text-small leading-relaxed text-ink-muted">
              A seat is one person&apos;s account, billed for the months it is
              active. A workspace is where a team plans together. Team is Pro
              plus the shared view; if calendar sync is all you need, Pro covers
              it.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
