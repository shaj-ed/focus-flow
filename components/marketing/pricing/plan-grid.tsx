import { planOrder, plans, type BillingPeriod } from "@/lib/pricing";

import { PlanCard } from "./plan-card";

const featuredPlanId = "pro";

export function PlanGrid({ period }: { period: BillingPeriod }) {
  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-3 lg:gap-6">
      {planOrder.map((id) => (
        <PlanCard
          key={id}
          plan={plans[id]}
          period={period}
          featured={id === featuredPlanId}
        />
      ))}
    </div>
  );
}
