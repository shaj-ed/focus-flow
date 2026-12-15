import { Surface } from "@/components/ui/surface";

const today = [
  { title: "Q3 planning brief", duration: "90m" },
  { title: "Pricing page copy", duration: "60m" },
  { title: "Review notes", duration: "45m" },
] as const;

export function CapacityVignette() {
  return (
    <Surface className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
            Thursday&apos;s capacity
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            After meetings and a buffer
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-medium tabular-nums text-ink">4h 30m</p>
          <p className="text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
            Focus left
          </p>
        </div>
      </div>

      <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
        <div className="flex justify-between gap-3 py-2.5">
          <dt className="text-ink-muted">Available</dt>
          <dd className="tabular-nums text-ink">6h 00m</dd>
        </div>
        <div className="flex justify-between gap-3 py-2.5">
          <dt className="text-ink-muted">Meetings</dt>
          <dd className="tabular-nums text-ink">−1h 00m</dd>
        </div>
        <div className="flex justify-between gap-3 py-2.5">
          <dt className="text-ink-muted">Buffer</dt>
          <dd className="tabular-nums text-ink">−0h 30m</dd>
        </div>
      </dl>

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
            Today
          </p>
          <p className="text-small tabular-nums text-ink-muted">
            3 tasks · 3h 15m
          </p>
        </div>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {today.map((task) => (
            <li
              key={task.title}
              className="flex justify-between gap-3 py-2 text-sm"
            >
              <span className="text-ink">{task.title}</span>
              <span className="shrink-0 tabular-nums text-ink-muted">
                {task.duration}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 rounded-control bg-surface-muted px-3 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
            Not today
          </p>
          <p className="text-small tabular-nums text-ink-muted">
            2 tasks · 1h 45m
          </p>
        </div>
        <p className="mt-1 text-sm text-ink">
          Vendor comparison · Inbox zero
        </p>
        <p className="mt-2 text-small text-ink-muted">
          Parked, not deleted. They return when there is room.
        </p>
      </div>
    </Surface>
  );
}

export function FocusVignette() {
  return (
    <Surface className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
          Focus session
        </p>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-eyebrow font-medium text-brand-strong">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-brand"
          />
          In progress
        </span>
      </div>

      <p className="mt-5 text-4xl font-medium tabular-nums tracking-tight text-ink">
        42:18
      </p>
      <p className="mt-1 text-sm text-ink-muted">remaining of 60 minutes</p>

      <div
        role="img"
        aria-label="30 percent of the focus session complete"
        className="mt-4 h-2 overflow-hidden rounded-full bg-surface-muted"
      >
        <div className="h-full w-[30%] rounded-full bg-brand" />
      </div>
      <div className="mt-2 flex justify-between gap-3 text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
        <span>17:42 elapsed</span>
        <span>Ends at 12:30</span>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <p className="text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
          Now
        </p>
        <p className="mt-1 text-sm font-medium text-ink">Pricing page copy</p>
      </div>

      <dl className="mt-4 grid gap-2 text-sm">
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
          <dt className="text-ink-muted">Notifications</dt>
          <dd className="font-medium text-ink">Paused in 3 apps</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
          <dt className="text-ink-muted">Team status</dt>
          <dd className="text-right font-medium text-ink">
            Heads-down until 12:30
          </dd>
        </div>
      </dl>

      <p className="mt-4 border-t border-line pt-3 text-small text-ink-muted">
        The block holds even when the calendar moves.
      </p>
    </Surface>
  );
}
