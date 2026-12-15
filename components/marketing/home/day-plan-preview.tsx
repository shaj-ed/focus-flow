import { Surface } from "@/components/ui/surface";
import { cn } from "@/lib/cn";

type PlanKind = "focus" | "meeting" | "admin" | "open";

type PlanItem = {
  time: string;
  title: string;
  duration: string;
  kind: PlanKind;
};

const plan: readonly PlanItem[] = [
  {
    time: "08:30",
    title: "Deep work — Q3 planning brief",
    duration: "90m",
    kind: "focus",
  },
  {
    time: "10:15",
    title: "Team stand-up",
    duration: "15m",
    kind: "meeting",
  },
  {
    time: "10:45",
    title: "Inbox and admin",
    duration: "30m",
    kind: "admin",
  },
  {
    time: "11:30",
    title: "Deep work — Pricing page copy",
    duration: "60m",
    kind: "focus",
  },
  {
    time: "13:30",
    title: "Client call",
    duration: "45m",
    kind: "meeting",
  },
  {
    time: "14:15",
    title: "Open for the unexpected",
    duration: "2h",
    kind: "open",
  },
];

const kindLabels: Record<PlanKind, string> = {
  focus: "Protected",
  meeting: "Meeting",
  admin: "Admin",
  open: "Open",
};

const kindStyles: Record<PlanKind, { dot: string; label: string; text: string }> =
  {
    focus: {
      dot: "bg-brand",
      label: "text-brand-strong",
      text: "text-ink",
    },
    meeting: {
      dot: "bg-accent",
      label: "text-accent",
      text: "text-ink",
    },
    admin: {
      dot: "bg-ink-muted",
      label: "text-ink-muted",
      text: "text-ink",
    },
    open: {
      dot: "bg-line",
      label: "text-ink-muted",
      text: "text-ink-muted",
    },
  };

const capacityLegend = [
  { label: "Focus", value: "2h 30m", dot: "bg-brand" },
  { label: "Meetings", value: "1h", dot: "bg-accent" },
  { label: "Admin", value: "30m", dot: "bg-ink-muted" },
  { label: "Open", value: "2h", dot: "bg-line" },
] as const;

/**
 * A read-only example of a planned day. It is real HTML rather than an image,
 * so the text stays legible at 320 px and is available to assistive technology.
 */
export function DayPlanPreview({ className }: { className?: string }) {
  return (
    <Surface
      className={cn(
        "w-full max-w-xl p-4 shadow-float sm:p-5 lg:ml-auto",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-eyebrow font-medium uppercase tracking-widest text-ink-muted">
            Example day
          </p>
          <p className="mt-1 text-sm font-medium text-ink">
            Thursday, March 12
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-eyebrow font-medium text-brand-strong">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-brand"
          />
          On track
        </span>
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium text-ink">
          4h planned{" "}
          <span className="font-normal text-ink-muted">of 6h</span>
        </p>
        <p className="text-small tabular-nums text-ink-muted">2h open</p>
      </div>

      <div
        role="img"
        aria-label="Capacity for the day: 4 hours planned of 6. Focus 2 hours 30, meetings 1 hour, admin 30 minutes, 2 hours open."
        className="mt-2 flex h-2 overflow-hidden rounded-full bg-surface-muted"
      >
        <span className="basis-5/12 bg-brand" />
        <span className="basis-2/12 bg-accent" />
        <span className="basis-1/12 bg-ink-muted" />
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-small text-ink-muted">
        {capacityLegend.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("h-2 w-2 shrink-0 rounded-full", item.dot)}
            />
            <span>{item.label}</span>
            <span className="ml-auto tabular-nums text-ink">
              {item.value}
            </span>
          </li>
        ))}
      </ul>

      <ol className="mt-5 divide-y divide-line border-t border-line">
        {plan.map((item) => {
          const styles = kindStyles[item.kind];

          return (
            <li
              key={`${item.time}-${item.title}`}
              className="grid grid-cols-[2.5rem_1fr] gap-3 py-3"
            >
              <span className="pt-0.5 text-small tabular-nums text-ink-muted">
                {item.time}
              </span>
              <div className="relative border-l border-line pl-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-1.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full",
                    styles.dot,
                  )}
                />
                <div className="flex items-baseline justify-between gap-3">
                  <p
                    className={cn(
                      "text-sm font-medium leading-snug",
                      styles.text,
                    )}
                  >
                    {item.title}
                  </p>
                  <span className="shrink-0 text-small tabular-nums text-ink-muted">
                    {item.duration}
                  </span>
                </div>
                <p
                  className={cn(
                    "mt-1 text-eyebrow font-medium uppercase tracking-wide",
                    styles.label,
                  )}
                >
                  {kindLabels[item.kind]}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </Surface>
  );
}
