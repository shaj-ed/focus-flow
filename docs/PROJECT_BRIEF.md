# FocusFlow — Project Brief

**Status:** v0.1 — proposed for approval  
**Last updated:** 2026-12-07  
**Related:** [ARCHITECTURE.md](./ARCHITECTURE.md) · [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)

## 1. What FocusFlow is

FocusFlow is a fictional SaaS productivity platform for knowledge workers who want to turn a task list into a realistic, protected day.

It combines three ideas:

- **Plan with capacity** — see how much focus time actually exists before committing to work.
- **Protect attention** — turn a planned block into a focus session that shields the user from interruptions.
- **Review honestly** — compare what was planned with what happened, then adjust the next week.

### One-sentence positioning

> FocusFlow helps you plan a day that fits your actual capacity, protect the hours that matter, and learn from where the time went.

### Tagline

**Make room for the work that matters.**

## 2. The problem

Knowledge workers are not short of task lists. They are short of uninterrupted time.

Three failures repeat:

1. **Task lists are infinite; days are not.** Most tools let people add work without showing whether it can fit.
2. **Calendars fill with other people’s priorities.** Focus time is what remains after meetings, not a first-class commitment.
3. **Focus is treated as a personal discipline problem.** It is usually a system design problem: unclear priorities, no protected time, and no feedback loop.

FocusFlow’s point of view is that a calmer, more honest plan beats a longer list.

## 3. Audience

### Primary

Individual knowledge workers who own their time but not their calendar:

- Product designers and engineers
- Writers, researchers, and consultants
- Founders and operators in small teams

They want to finish meaningful work without turning productivity into a second job.

### Secondary

Team leads and small-team operators who want shared focus hours, fewer interruptions, and a more realistic view of capacity.

### Explicitly not for

People looking for a full project-management suite, a social task feed, or a tool that gamifies productivity with streaks and guilt.

## 4. Product principles

1. **Fit the day, not the list.** A plan should show its own limits.
2. **Protect before optimizing.** Fewer interruptions beat cleverer prioritization.
3. **Calm is a feature.** The interface should recede when the work begins.
4. **Review without judgment.** Reflection should produce a better next week, not a score.
5. **Team focus is an agreement.** Shared quiet hours matter more than individual hacks.

## 5. Core product loop

| Step | User need | FocusFlow response |
|---|---|---|
| Collect | “I have too many open loops.” | One inbox for tasks and commitments |
| Plan | “What can I actually finish today?” | Capacity-aware day plan with realistic time blocks |
| Protect | “I keep getting pulled away.” | Focus sessions, notification shield, shared focus hours |
| Review | “Where did the week go?” | Short weekly review, estimate vs. actual, focus trends |

The marketing site explains this loop; it does not simulate the whole product.

## 6. Site scope: four pages

| Route | Page | Job | Primary action | Success signal |
|---|---|---|---|---|
| `/` | Home | Explain the product and create desire | Start free → `/pricing` | Visitor understands the promise and the loop |
| `/features` | Features | Prove how planning, protection, and review work | See pricing / Start free | Visitor can name three concrete capabilities |
| `/pricing` | Pricing | Help the visitor choose a plan | Choose a plan | Visitor understands price, trial, and differences |
| `/about` | About | Build trust in the team and point of view | See how it works / Say hello | Visitor believes the team understands the problem |

### Conversion constraint

This is a fictional product. There is no auth, checkout, or backend.

- “Start free” and “See pricing” link to `/pricing`.
- Plan CTAs use `mailto:hello@focusflow.example?subject=...` with the plan name in the subject.
- “Say hello” uses the same address.
- No dead `#` links and no fake checkout flow.

## 7. Page requirements

### Home (`/`)

**Purpose:** In one screen, explain what FocusFlow does, who it is for, and why it is different from another task manager.

**Required content, in order:**

1. **Hero** — one `<h1>`, a two-sentence subhead, primary and secondary CTAs, and a product artifact showing a realistic day plan with focus capacity and one protected block.
2. **Problem strip** — three short statements about infinite lists, crowded calendars, and fragmented attention. Editorial layout, not three identical cards.
3. **How it works** — three steps: Plan, Protect, Review. Each step names a concrete outcome.
4. **Feature proof** — two or three alternating sections with HTML/CSS product vignettes: capacity-aware planning, focus protection, and weekly review.
5. **Proof** — one realistic testimonial and two or three product facts. No generic logo wall.
6. **Pricing teaser** — a short band that links to `/pricing`; not a duplicate of the full pricing page.
7. **Closing CTA** — one clear next action, reused from the shared closing-CTA component.

**States and behavior:** default, hover, focus, mobile navigation open/closed. No data loading.

**Responsive rule:** single column below `md`; asymmetric 5/7 or 7/5 columns at `lg`; never a centered stack of identical cards.

**Reject:** gradient hero, floating dashboard screenshot, purple/indigo palette, stock logo wall, “supercharge your productivity” copy.

### Features (`/features`)

**Purpose:** Prove that FocusFlow is a coherent system, not a feature list.

**Required content, in order:**

1. **Intro** — `<h1>`, a direct promise, and a short explanation of the three-stage loop.
2. **In-page navigation** — anchor links to Plan, Protect, and Review. Must work without JavaScript and have `scroll-margin-top` for the sticky header.
3. **Plan group** — capacity-aware day planning, calendar-aware blocks, and a “not today” parking lot.
4. **Protect group** — focus sessions, notification shield, and shared team focus hours.
5. **Review group** — weekly review, estimate vs. actual, and focus trends.
6. **Where it fits** — an honest comparison with task managers and calendars. Use a real table, not a decorative grid.
7. **Integration strip** — generic categories such as calendar sync, task import, and status sync. Do not imply real partnerships.
8. **Closing CTA** — shared component.

**States and behavior:** anchor focus/hover, mobile table scroll, keyboard navigation. No client state required.

**Responsive rule:** feature groups stack on mobile; text and vignette alternate at `lg`. Tables scroll inside a labeled region rather than collapsing into unreadable columns.

**Reject:** a uniform 3×3 feature-card grid, icon soup, feature names without outcomes, fake integration logos.

### Pricing (`/pricing`)

**Purpose:** Make the plan choice understandable and low-pressure.

**Required content, in order:**

1. **Intro** — `<h1>`, “Start with a 14-day Pro trial. No card required.”, and a short note that annual billing saves 25%.
2. **Billing toggle** — monthly/annual, with annual saving 25%. A real radio group, not two clickable `<div>`s.
3. **Plan cards** — Free, Pro, Team. Each card names the audience, the price, the key limits, and one CTA.
4. **Comparison table** — grouped rows for planning, protection, review, and team administration. Real table semantics.
5. **FAQ** — five questions using native `<details>` / `<summary>`. Cover the trial and card requirement, changing plans, what happens after the trial, annual billing, and cancellation/data export.
6. **Closing CTA** — “Not sure which plan? Talk to us.”

**Proposed plans:**

| Plan | Monthly | Annual (per month) | Best for | Key limits |
|---|---|---|---|---|
| Free | $0 | $0 | Trying the loop | 1 workspace, 3 active projects, 7-day history |
| Pro | $12 | $9 | Individual knowledge work | Unlimited projects, calendar sync, focus insights, 1-year history |
| Team | $24 | $18 | Small teams | Everything in Pro, shared focus hours, team capacity view, centralized billing |

All prices are USD per user per month. Annual prices are billed yearly. These numbers are placeholders for the fictional product.

**States and behavior:** monthly selected, annual selected, FAQ open/closed, table scroll, focus-visible. The billing toggle must announce the selected period and the savings without moving the layout.

**Responsive rule:** plan cards stack below `lg`; the comparison table scrolls horizontally with a visible cue and an accessible region label.

**Reject:** fake countdowns, “only 2 seats left” pressure, crossed-out prices that were never charged, hidden fees.

### About (`/about`)

**Purpose:** Build trust in the people and the point of view behind the product.

**Required content, in order:**

1. **Intro** — `<h1>`, the mission, and a plain-language explanation of why attention is a design problem.
2. **What we believe** — four principles, each with a short paragraph.
3. **Story and timeline** — 2021 prototype, 2022 private beta, 2024 team focus hours, 2026 today. Specific but fictional.
4. **Team** — four people with names, roles, and one-line perspectives. Use typographic portraits, not stock photos.
5. **How we work** — three short statements about async-first work, dogfooding, and customer research.
6. **Closing CTA** — “See how FocusFlow works” and “Say hello.”

**States and behavior:** default, focus, mobile stacking. No data loading.

**Responsive rule:** editorial two-column sections at `lg`; single column below `md`; team portraits remain legible at 320 px.

**Reject:** “We’re passionate about productivity,” generic founding-story clichés, fake investor logos, stock team photography.

## 8. Content and voice

**Voice:** calm, direct, specific, slightly opinionated. Write like a thoughtful colleague, not a growth marketer.

**Rules:**

- US English, sentence case for headings and buttons.
- Prefer concrete nouns and verbs: focus block, capacity, meeting buffer, weekly review.
- Use short paragraphs; one idea per paragraph.
- Use realistic names, roles, and numbers; keep them consistent across pages.
- Label fictional pricing and team details in the docs, not in the UI.
- Avoid: “supercharge,” “unleash,” “revolutionize,” “10x,” “game-changing,” “seamlessly,” “AI-powered.”
- No lorem ipsum. Real copy is part of the layout test.

## 9. Design direction

**Working name:** “Quiet workshop / editorial field notes.”

| Element | Direction |
|---|---|
| Palette | Warm paper, deep ink, moss green brand, restrained clay accent, separate danger red |
| Typography | Newsreader for display headings and editorial emphasis; Geist Sans for all other text, including labels, metadata, numbers, metrics, and buttons; no monospace anywhere |
| Layout | Asymmetric editorial grids with strong left alignment; time-grid and field-note motif; controlled whitespace |
| Signature motif | Time ruler, capacity bar, tabular-figure timestamps, margin annotations, status stamps; used to label the product loop |
| Surfaces | Crisp `surface` white for product artifacts; 1px borders; small radii; one subtle floating shadow for the hero artifact |
| Imagery | HTML/CSS product vignettes and typographic portraits; no stock photography |
| Motion | 150–200 ms state transitions only; respect `prefers-reduced-motion` |
| Density | Calm but not empty; 600–1,000 words per page depending on the page |

**Avoid:** purple/indigo gradients, glassmorphism, oversized rounded cards, shadow-heavy design, generic hero + three-card feature grid, decorative icons on every heading, fake dashboards made of unreadable tiny text, centered serif “calm app” layouts without product evidence.

## 10. Success criteria

### Product and engineering

- All four routes exist with unique metadata and a consistent site shell.
- Pages are statically prerenderable; no unnecessary dynamic APIs.
- Only two application client islands: mobile navigation and pricing billing toggle.
- Responsive at 320, 768, 1024, and 1440 px with no unintended horizontal scroll.
- WCAG 2.2 AA: keyboard access, visible focus, semantic landmarks, one `<h1>` per page, contrast checked.
- `npm run lint`, TypeScript checks, and `npm run build` pass.
- Lighthouse targets on a production build: Performance ≥ 95, Accessibility 100, Best Practices ≥ 95, SEO 100. Report actual scores.
- No `any`, no duplicated UI implementations, no unnecessary dependencies.

### Learning goals

- Understand where Server and Client Component boundaries belong.
- Practice a CSS-first design system with Tailwind v4 tokens.
- Build accessible interactive patterns: dialog navigation, radio-group toggle, responsive table.
- Deliver in small, reviewable increments with honest verification.

## 11. Non-goals

- Real authentication, billing, checkout, database, or email delivery.
- A logged-in product UI, dashboard, or onboarding flow.
- CMS, MDX blog, docs site, changelog, or customer portal.
- Dark mode in v1.
- Internationalization.
- Analytics, A/B testing, or marketing automation.
- Real third-party integrations or partner logos.
- Stock photography, custom illustration assets, or a design-tool dependency.
- UI component library, animation library, global state library, Storybook, or a new test framework.

## 12. Assumptions and open decisions

These are proposed defaults, not irreversible facts. They should be confirmed before implementation.

| Decision | Proposed default | Why it is open |
|---|---|---|
| Brand domain | `focusflow.example` | Reserved example domain; avoids implying a real site |
| Visual direction | Quiet workshop / editorial field notes | Sets the whole design language |
| Dark mode | Light-only v1 | Avoids an untested second theme |
| Pricing | Free / Pro $12 / Team $24, annual 25% off | Fictional numbers; easy to change |
| Team names | Four fictional people | Needed for About content |
| Typed routes | Enable `typedRoutes` | Small config change with compile-time link safety |
| OG image | Defer unless needed | Basic metadata first; generated image is a stretch task |

