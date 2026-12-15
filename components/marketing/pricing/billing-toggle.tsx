"use client";

import { useId, useState, type ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { annualDiscountPercent, type BillingPeriod } from "@/lib/pricing";

const options = [
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Annual" },
] as const satisfies readonly { value: BillingPeriod; label: string }[];

type BillingToggleProps = {
  monthly: ReactNode;
  annual: ReactNode;
};

const pillStyles =
  "block rounded-[0.375rem] px-3.5 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus";

/**
 * The only state on the pricing page: which billing period the two
 * server-rendered grids show. The period and the saving are announced in a
 * status line, so the price change is not silent.
 */
export function BillingToggle({ monthly, annual }: BillingToggleProps) {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const groupName = useId();
  const isAnnual = period === "annual";

  return (
    <>
      <div className="mt-8 border-y border-line bg-surface-muted/40">
        <Container>
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <fieldset>
                <legend className="sr-only">Billing period</legend>
                <div className="inline-flex rounded-control border border-line bg-surface p-1">
                  {options.map((option) => (
                    <label key={option.value} className="cursor-pointer">
                      <input
                        type="radio"
                        name={groupName}
                        value={option.value}
                        checked={period === option.value}
                        onChange={() => setPeriod(option.value)}
                        className="peer sr-only"
                      />
                      <span className={pillStyles}>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="text-small text-ink-muted">
                Annual saves {annualDiscountPercent}%
              </p>
            </div>

            <p role="status" className="text-small text-ink-muted">
              {isAnnual
                ? `Annual prices, billed once a year. You save ${annualDiscountPercent}%.`
                : `Monthly prices. Switch to annual and save ${annualDiscountPercent}%.`}
            </p>
          </div>
        </Container>
      </div>

      <Container className="mt-8">{isAnnual ? annual : monthly}</Container>
    </>
  );
}
