export type FeatureGroupId = "plan" | "protect" | "review";

export type Capability = {
  name: string;
  description: string;
};

export type FeatureGroupContent = {
  id: FeatureGroupId;
  time: string;
  stage: string;
  note: string;
  heading: string;
  lead: string;
  capabilities: readonly Capability[];
};

/**
 * The three stages of the loop. Times match the workflow on Home so the
 * product reads as one system across pages.
 */
export const featureGroups = [
  {
    id: "plan",
    time: "08:30",
    stage: "Plan",
    note: "What fits today",
    heading: "Plan against the week, not the wish.",
    lead: "FocusFlow reads the calendar before it asks you to commit. Meetings, travel, and a buffer come out first, so the plan starts from hours that exist.",
    capabilities: [
      {
        name: "Capacity-aware planning",
        description:
          "Every day shows its real focus time. A 40-hour week with 18 hours of meetings is not a 40-hour week.",
      },
      {
        name: "Calendar-aware blocks",
        description:
          "Meetings are subtracted before you plan, and a block re-flows when the calendar moves under it.",
      },
      {
        name: "A not-today list",
        description:
          "Work that cannot fit is parked with its context, so it returns when a day has room rather than when a deadline panics.",
      },
    ],
  },
  {
    id: "protect",
    time: "11:00",
    stage: "Protect",
    note: "Where the quiet goes",
    heading: "Protect the block once it starts.",
    lead: "A plan is only as good as the hour it produces. A focus session holds the time, keeps the noise out, and makes the boundary visible to everyone else.",
    capabilities: [
      {
        name: "Focus sessions",
        description:
          "One task, a start, and a visible end. Nothing to babysit and no streak to keep alive.",
      },
      {
        name: "Notification shield",
        description:
          "Messages are held rather than lost, and arrive together when the block ends. One escalation path stays open for real urgency.",
      },
      {
        name: "Shared team focus hours",
        description:
          "Your team can see when you are heads-down, so the quiet hours get planned around instead of negotiated every morning.",
      },
    ],
  },
  {
    id: "review",
    time: "16:30",
    stage: "Review",
    note: "What the week took",
    heading: "Review what the week actually took.",
    lead: "Estimates are guesses until they meet a calendar. The weekly review compares both, keeps one lesson, and carries it into next Monday.",
    capabilities: [
      {
        name: "A weekly review",
        description:
          "Fifteen minutes, four numbers, one decision for next week. No score, no badge, no judgement.",
      },
      {
        name: "Estimate against actual",
        description:
          "Per project, you see where the plan was optimistic and by how much, before the next plan repeats it.",
      },
      {
        name: "Focus trends",
        description:
          "Protected hours per week, so you can tell a bad week apart from a bad month.",
      },
    ],
  },
] as const satisfies readonly FeatureGroupContent[];

export const comparisonColumns = [
  "FocusFlow",
  "Task manager",
  "Calendar",
] as const;

export type ComparisonRow = {
  need: string;
  focusflow: string;
  taskManager: string;
  calendar: string;
};

export const comparisonRows = [
  {
    need: "Shows the hours you actually have",
    focusflow: "Before you plan",
    taskManager: "No",
    calendar: "Busy time only",
  },
  {
    need: "Re-plans when a meeting lands",
    focusflow: "Adjusts the day",
    taskManager: "No",
    calendar: "The meeting wins",
  },
  {
    need: "Keeps a focus block uninterrupted",
    focusflow: "Shield and team hours",
    taskManager: "A timer, at best",
    calendar: "No",
  },
  {
    need: "Holds work that cannot fit today",
    focusflow: "Not-today list",
    taskManager: "A longer backlog",
    calendar: "No",
  },
  {
    need: "Compares estimate with actual",
    focusflow: "Weekly review",
    taskManager: "Separate time tracking",
    calendar: "No",
  },
] as const satisfies readonly ComparisonRow[];

export type Connection = {
  category: string;
  description: string;
  availability: string;
};

export const connections = [
  {
    category: "Calendar",
    description:
      "Two-way sync on Pro, so a meeting that moves takes its block with it.",
    availability: "Pro",
  },
  {
    category: "Tasks",
    description:
      "CSV import on every plan. Bring the list once, then let the plan decide what fits.",
    availability: "All plans",
  },
  {
    category: "Status",
    description:
      "Shared focus hours on Team, so heads-down is visible without a status post.",
    availability: "Team",
  },
] as const satisfies readonly Connection[];
