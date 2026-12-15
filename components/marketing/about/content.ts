export type Principle = {
  /** Two-digit index for the margin of the list. */
  index: string;
  title: string;
  body: string;
};

export type Milestone = {
  year: string;
  title: string;
  body: string;
};

export type Person = {
  name: string;
  initials: string;
  role: string;
  /** One line in the person's own register, not a testimonial. */
  perspective: string;
};

export type WorkingNote = {
  label: string;
  body: string;
};

/**
 * About copy. Everything here is fictional, but the dates, names, and claims
 * stay consistent with the Home page and the Features page.
 */
export const principles = [
  {
    index: "01",
    title: "Capacity before ambition",
    body: "A plan that ignores your calendar is a wish. We start from the hours that exist, subtract the meetings, and let the week be the limit it already is, even on the weeks that disappoint.",
  },
  {
    index: "02",
    title: "Defaults over discipline",
    body: "Protection should not depend on willpower at eleven in the morning. A focus block starts shielded, because that decision belongs to the person who planned the block.",
  },
  {
    index: "03",
    title: "Show the trade, never the guilt",
    body: "Accepting a meeting moves the plan, and we show what moved. Nothing turns red, and nothing is counted against you later.",
  },
  {
    index: "04",
    title: "Review the week, not the day",
    body: "Daily scores reward busyness. A week shows where the hours actually went, including the ones nobody planned.",
  },
] as const satisfies readonly Principle[];

export const timeline = [
  {
    year: "2021",
    title: "A spreadsheet and a gap",
    body: "Ines tracked six weeks of estimated and actual hours. The gap never dropped below 30%, and no task manager could show it.",
  },
  {
    year: "2022",
    title: "Private beta, sixty people",
    body: "We invited people who had already tried everything else. The not-today list was used daily in week one; the streak counter we built was not.",
  },
  {
    year: "2024",
    title: "Team focus hours",
    body: "Teams kept asking to see the same quiet hour without booking a meeting for it. Shared focus hours shipped, and the standing update got shorter.",
  },
  {
    year: "2026",
    title: "Today",
    body: "One loop, no inbox, no chat, no notification feed. We would rather ship less than add a surface nobody asked to keep.",
  },
] as const satisfies readonly Milestone[];

export const team = [
  {
    name: "Ines Haddad",
    initials: "IH",
    role: "Co-founder, product",
    perspective: "A plan you cannot keep is a plan you will learn to ignore.",
  },
  {
    name: "Tomas Reiter",
    initials: "TR",
    role: "Co-founder, engineering",
    perspective:
      "The calendar is the only honest record of where the time went.",
  },
  {
    name: "Priya Raman",
    initials: "PR",
    role: "Design",
    perspective: "If a screen needs a tutorial, the default is wrong.",
  },
  {
    name: "Jonas Berg",
    initials: "JB",
    role: "Research",
    perspective:
      "Ask what someone did last Tuesday, not what they would like to do.",
  },
] as const satisfies readonly Person[];

export const workingNotes = [
  {
    label: "Async first",
    body: "We write before we meet. A decision needs a short document, not a calendar slot.",
  },
  {
    label: "We use it",
    body: "Every working day starts with a FocusFlow plan, including the days we spend building it.",
  },
  {
    label: "Research on Tuesdays",
    body: "Tuesdays go to customer conversations. The rest of the week, everyone takes a turn on support.",
  },
] as const satisfies readonly WorkingNote[];
