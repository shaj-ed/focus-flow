import { Surface } from "@/components/ui/surface";
import { cn } from "@/lib/cn";

const week = [
  {
    day: "Mon",
    free: "4h 30m",
    plannedWidth: "w-[31%]",
    meetingsWidth: "w-[12%]",
  },
  {
    day: "Tue",
    free: "4h 00m",
    plannedWidth: "w-[19%]",
    meetingsWidth: "w-[31%]",
  },
  {
    day: "Wed",
    free: "4h 15m",
    plannedWidth: "w-[41%]",
    meetingsWidth: "w-[6%]",
  },
  {
    day: "Thu",
    free: "3h 15m",
    plannedWidth: "w-[22%]",
    meetingsWidth: "w-[37%]",
  },
  {
    day: "Fri",
    free: "4h 30m",
    plannedWidth: "w-[25%]",
    meetingsWidth: "w-[19%]",
  },
] as const;

const held = [
  { app: "Mail", count: "4 held" },
  { app: "Chat", count: "11 held" },
  { app: "Calendar", count: "2 held" },
] as const;

const people = ["MC", "JR", "AO", "SK"] as const;

const reviewRows = [
  {
    project: "Q3 planning brief",
    estimate: "4h 00m",
    actual: "4h 30m",
    delta: "+30m",
    over: true,
  },
  {
    project: "Pricing page copy",
    estimate: "3h 00m",
    actual: "2h 45m",
    delta: "−15m",
    over: false,
  },
  {
    project: "Client workshop",
    estimate: "2h 00m",
    actual: "3h 20m",
    delta: "+1h 20m",
    over: true,
  },
  {
    project: "Admin",
    estimate: "1h 00m",
    actual: "1h 05m",
    delta: "+05m",
    over: true,
  },
] as const;

const trend = [
  { week: "W8", value: "6h 00m", height: "h-7", current: false },
  { week: "W9", value: "7h 30m", height: "h-9", current: false },
  { week: "W10", value: "5h 45m", height: "h-7", current: false },
  { week: "W11", value: "8h 10m", height: "h-10", current: true },
] as const;

const chipStyles =
  "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-eyebrow font-medium text-brand-strong";

const labelStyles =
  "text-eyebrow font-medium uppercase tracking-widest text-ink-muted";

export function PlanVignette() {
  return (
    <Surface className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={labelStyles}>Week of March 9</p>
          <p className="mt-1 text-sm text-ink-muted">Calendar synced</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-medium tabular-nums text-ink">20h 30m</p>
          <p className={labelStyles}>Focus left</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="flex items-center gap-1.5 text-eyebrow uppercase tracking-wide text-ink-muted">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand" />
          Planned
        </span>
        <span className="flex items-center gap-1.5 text-eyebrow uppercase tracking-wide text-ink-muted">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
          Meetings
        </span>
      </div>

      <ul className="mt-2 border-t border-line">
        {week.map((day) => (
          <li
            key={day.day}
            className="grid grid-cols-[2.25rem_1fr_3.75rem] items-center gap-2 border-b border-line py-2.5 sm:gap-3"
          >
            <span className="text-small text-ink-muted">{day.day}</span>
            <span
              aria-hidden="true"
              className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
            >
              <span className={cn("h-full bg-brand", day.plannedWidth)} />
              <span className={cn("h-full bg-accent", day.meetingsWidth)} />
            </span>
            <span className="text-right text-small tabular-nums text-ink">
              {day.free}
              <span className="sr-only"> free</span>
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-small text-ink-muted">
        Tuesday&apos;s 14:00 moved to Thursday. The plan re-flowed without a
        rebuild.
      </p>

      <div className="mt-3 rounded-control bg-surface-muted px-3 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <p className={labelStyles}>Not today</p>
          <p className="text-small tabular-nums text-ink-muted">
            3 tasks · 2h 10m
          </p>
        </div>
        <p className="mt-1 text-sm text-ink">
          Vendor comparison, Q3 offsite notes, expense sweep
        </p>
      </div>
    </Surface>
  );
}

export function ProtectVignette() {
  return (
    <Surface className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className={labelStyles}>Focus session</p>
        <span className={chipStyles}>
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
          Shield on
        </span>
      </div>

      <p className="mt-5 text-2xl font-medium tabular-nums tracking-tight text-ink">
        11:00–12:00
      </p>
      <p className="mt-1 text-sm text-ink-muted">
        Pricing page copy · 42 min left
      </p>

      <dl className="mt-5 border-t border-line pt-3 text-sm">
        {held.map((item) => (
          <div
            key={item.app}
            className="flex items-baseline justify-between gap-3 py-1.5"
          >
            <dt className="text-ink">{item.app}</dt>
            <dd className="tabular-nums text-ink-muted">{item.count}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 rounded-control bg-surface-muted px-3 py-3">
        <p className={labelStyles}>Shared focus hours</p>
        <p className="mt-1 text-sm font-medium text-ink">
          Design team · 4 heads-down until 12:30
        </p>
        <ul aria-hidden="true" className="mt-2 flex gap-1.5">
          {people.map((person) => (
            <li
              key={person}
              className="grid h-7 w-7 place-items-center rounded-full border border-line bg-surface text-eyebrow font-medium text-ink-muted"
            >
              {person}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-small text-ink-muted">
          Status is set by the block, not by a message.
        </p>
      </div>

      <p className="mt-4 text-small text-ink-muted">
        One escalation path stays open: a direct message from your team lead.
      </p>
    </Surface>
  );
}

export function ReviewVignette() {
  return (
    <Surface className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className={labelStyles}>Week 11 review</p>
        <span className={chipStyles}>
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
          Closed
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="text-2xl font-medium tabular-nums text-ink">11h 40m</p>
        <p className="text-sm text-ink-muted">actual, against 10h 00m estimated</p>
      </div>
      <p className="mt-1 text-small font-medium text-accent">
        +1h 40m over estimate
      </p>

      <table className="mt-4 w-full border-collapse text-small">
        <caption className="sr-only">
          Estimated and actual hours by project for week 11
        </caption>
        <thead>
          <tr className="text-left">
            <th scope="col" className="pb-2 font-medium text-ink-muted">
              Project
            </th>
            <th scope="col" className="pb-2 text-right font-medium text-ink-muted">
              Est.
            </th>
            <th scope="col" className="pb-2 text-right font-medium text-ink-muted">
              Actual
            </th>
            <th scope="col" className="pb-2 text-right font-medium text-ink-muted">
              Diff
            </th>
          </tr>
        </thead>
        <tbody>
          {reviewRows.map((row) => (
            <tr key={row.project} className="border-t border-line">
              <th
                scope="row"
                className="py-2 pr-2 text-left font-normal text-ink"
              >
                {row.project}
              </th>
              <td className="py-2 text-right tabular-nums text-ink-muted">
                {row.estimate}
              </td>
              <td className="py-2 text-right tabular-nums text-ink">
                {row.actual}
              </td>
              <td
                className={cn(
                  "py-2 text-right tabular-nums",
                  row.over ? "text-accent" : "text-ink-muted",
                )}
              >
                {row.delta}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-5 border-t border-line pt-4">
        <p className={labelStyles}>Focus by week</p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {trend.map((point) => (
            <div key={point.week}>
              <div aria-hidden="true" className="flex h-10 items-end">
                <div
                  className={cn(
                    "w-full rounded-sm",
                    point.current ? "bg-brand" : "bg-brand-soft",
                    point.height,
                  )}
                />
              </div>
              <p className="mt-1.5 text-eyebrow font-medium uppercase tracking-wide text-ink-muted">
                {point.week}
              </p>
              <p className="text-small tabular-nums text-ink">{point.value}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-4 text-small text-ink-muted">
        Next week: leave 30 minutes after the Tuesday stand-up.
      </p>
    </Surface>
  );
}
