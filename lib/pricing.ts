import { site } from "@/lib/site";

export type BillingPeriod = "monthly" | "annual";

export type PlanId = "free" | "pro" | "team";

export type Plan = {
  id: PlanId;
  name: string;
  audience: string;
  /** Price per user, per month. For annual plans this is the monthly equivalent. */
  monthly: number;
  annual: number;
  limits: readonly string[];
  ctaLabel: string;
};

export const annualDiscountPercent = 25;

/**
 * One source for every price and limit on the site. The Home teaser, the plan
 * cards, the comparison table, and the FAQ all read from here.
 */
export const plans = {
  free: {
    id: "free",
    name: "Free",
    audience: "For trying the loop",
    monthly: 0,
    annual: 0,
    limits: ["1 workspace", "3 active projects", "7 days of history"],
    ctaLabel: "Start free",
  },
  pro: {
    id: "pro",
    name: "Pro",
    audience: "For individual knowledge work",
    monthly: 12,
    annual: 9,
    limits: [
      "Unlimited projects",
      "Calendar sync",
      "Focus insights",
      "1 year of history",
    ],
    ctaLabel: "Start Pro trial",
  },
  team: {
    id: "team",
    name: "Team",
    audience: "For small teams that plan together",
    monthly: 24,
    annual: 18,
    limits: [
      "Everything in Pro",
      "Shared focus hours",
      "Team capacity view",
      "Centralized billing",
    ],
    ctaLabel: "Start Team trial",
  },
} as const satisfies Record<PlanId, Plan>;

export const planOrder = ["free", "pro", "team"] as const;

export function planPrice(plan: Plan, period: BillingPeriod) {
  return period === "monthly" ? plan.monthly : plan.annual;
}

export function planYearlyTotal(plan: Plan) {
  return plan.annual * 12;
}

/** What annual billing keeps in the customer's pocket over twelve months. */
export function planYearlySaving(plan: Plan) {
  return (plan.monthly - plan.annual) * 12;
}

export function planCtaHref(plan: Plan) {
  return `mailto:${site.email}?subject=${encodeURIComponent(
    `FocusFlow ${plan.name} plan`,
  )}`;
}

export type ComparisonRow = {
  feature: string;
  free: string;
  pro: string;
  team: string;
};

export type ComparisonGroup = {
  title: string;
  rows: readonly ComparisonRow[];
};

export const comparisonGroups = [
  {
    title: "Planning",
    rows: [
      {
        feature: "Capacity-aware day plan",
        free: "Included",
        pro: "Included",
        team: "Included",
      },
      {
        feature: "Active projects",
        free: "3",
        pro: "Unlimited",
        team: "Unlimited",
      },
      {
        feature: "Calendar sync",
        free: "Not included",
        pro: "Included",
        team: "Included",
      },
      {
        feature: "Not-today list",
        free: "Included",
        pro: "Included",
        team: "Included",
      },
    ],
  },
  {
    title: "Protection",
    rows: [
      {
        feature: "Focus sessions",
        free: "Included",
        pro: "Included",
        team: "Included",
      },
      {
        feature: "Notification shield",
        free: "Included",
        pro: "Included",
        team: "Included",
      },
      {
        feature: "Shared focus hours",
        free: "Not included",
        pro: "Not included",
        team: "Included",
      },
      {
        feature: "Team capacity view",
        free: "Not included",
        pro: "Not included",
        team: "Included",
      },
    ],
  },
  {
    title: "Review",
    rows: [
      {
        feature: "Weekly review",
        free: "Included",
        pro: "Included",
        team: "Included",
      },
      {
        feature: "Estimate vs actual",
        free: "Included",
        pro: "Included",
        team: "Included",
      },
      {
        feature: "Focus insights",
        free: "Not included",
        pro: "Included",
        team: "Included",
      },
      { feature: "History", free: "7 days", pro: "1 year", team: "1 year" },
    ],
  },
  {
    title: "Administration",
    rows: [
      {
        feature: "Centralized billing",
        free: "Not included",
        pro: "Not included",
        team: "Included",
      },
      {
        feature: "CSV import and export",
        free: "Included",
        pro: "Included",
        team: "Included",
      },
    ],
  },
] as const satisfies readonly ComparisonGroup[];

export type FaqItem = {
  question: string;
  answer: string;
};

export const faqs = [
  {
    question: "Do I need a card for the Pro trial?",
    answer:
      "No. The trial starts without payment details, and nothing is charged when it ends. If you do nothing, the workspace simply returns to the free plan.",
  },
  {
    question: "What happens after the 14 days?",
    answer:
      "The workspace drops to the free plan. Projects, tasks, and past reviews stay readable; you lose calendar sync, focus insights, and the longer history until you upgrade again.",
  },
  {
    question: "Can I change plans later?",
    answer:
      "Yes, in either direction. Upgrades apply immediately and downgrades apply at the end of the current period, so you never pay twice for the same month.",
  },
  {
    question: "How does annual billing work?",
    answer: `Annual plans are billed once for the year at $${plans.pro.annual} per month for Pro and $${plans.team.annual} per month for Team — $${planYearlyTotal(
      plans.pro,
    )} and $${planYearlyTotal(
      plans.team,
    )}. That is ${annualDiscountPercent}% less than paying monthly, or $${planYearlySaving(
      plans.pro,
    )} saved on Pro and $${planYearlySaving(plans.team)} on Team.`,
  },
  {
    question: "Can I cancel and take my data with me?",
    answer:
      "Yes. Cancel at any time and keep access until the period ends. CSV import and export are available on every plan, including Free, and the export covers projects, tasks, time entries, and review notes.",
  },
] as const satisfies readonly FaqItem[];
