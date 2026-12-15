import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  planCtaHref,
  planPrice,
  planYearlyTotal,
  type BillingPeriod,
  type Plan,
} from "@/lib/pricing";

type PlanCardProps = {
  plan: Plan;
  period: BillingPeriod;
  featured?: boolean;
};

/**
 * A plan reads like a rate note: audience, price, the limits that actually
 * differ, one action. Nothing is hidden behind a tooltip.
 */
export function PlanCard({ plan, period, featured = false }: PlanCardProps) {
  const price = planPrice(plan, period);
  const note =
    plan.monthly === 0
      ? "No card required"
      : period === "monthly"
        ? "Billed monthly"
        : `Billed $${planYearlyTotal(plan)} per year`;

  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-card border bg-surface p-5 sm:p-6",
        featured ? "border-brand" : "border-line",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-h3 font-semibold text-ink">{plan.name}</h3>
        {featured ? (
          <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 text-eyebrow font-medium text-brand-strong">
            14-day trial
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-small text-ink-muted">{plan.audience}</p>

      <p className="mt-5 flex items-baseline gap-2">
        <span className="text-4xl font-medium tabular-nums text-ink">
          ${price}
        </span>
        <span className="text-small text-ink-muted">per month</span>
      </p>
      <p className="mt-1 text-small whitespace-nowrap text-ink-muted">{note}</p>

      <ul className="mt-5 divide-y divide-line border-t border-line text-small">
        {plan.limits.map((limit) => (
          <li key={limit} className="flex gap-2.5 py-2 text-ink-muted">
            <span
              aria-hidden="true"
              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand"
            />
            <span>{limit}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-6">
        <a
          href={planCtaHref(plan)}
          className={buttonStyles(featured ? "primary" : "secondary", "w-full")}
        >
          {plan.ctaLabel}
        </a>
      </div>
    </article>
  );
}
