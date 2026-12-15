# FocusFlow — Implementation Plan

**Status:** v0.1 — proposed for approval  
**Last updated:** 2026-12-07  
**Related:** [PROJECT_BRIEF.md](./PROJECT_BRIEF.md) · [ARCHITECTURE.md](./ARCHITECTURE.md)

## 1. Working agreement

- No UI or application code is written until the brief, architecture, and this plan are approved.
- Work proceeds one small task at a time. Each task has its own deliverable and verification.
- Do not combine unrelated refactors with a page task.
- Prefer Server Components. Add `"use client"` only for the approved client islands.
- Use semantic HTML and accessible names before adding ARIA.
- Keep components focused; split before roughly 200 lines.
- Do not add dependencies beyond the planned `lucide-react` install without approval.
- Read the relevant Next.js 16 guide in `node_modules/next/dist/docs/` before using an unfamiliar API.
- Report verification honestly. Never claim a check passed without running it.

**Size key:** S = single component or config change; M = page section or interaction; L = phase gate with full page QA.

## 2. Definition of done

A task is done when:

- The requested change is complete and scoped to the task.
- TypeScript compiles with no `any` and no unexplained suppression.
- ESLint passes for the changed code.
- The change works at 320, 768, 1024, and 1440 px where visual.
- Keyboard access and visible focus are verified where interactive.
- No duplicate UI implementation was introduced.
- Loading, empty, error, and success states are handled where relevant.
- `npm run build` passes at the phase gate.
- A small commit is created with a descriptive message.

## 3. Verification commands

```bash
npm run dev          # visual, keyboard, and browser checks
npm run lint         # ESLint
npm run typecheck    # added in F1; runs tsc --noEmit
npm run build        # production build and prerender check
```

Optional browser checks: Lighthouse, axe DevTools, accessibility tree, 200% zoom, reduced-motion emulation. No new test dependency is required.

## 4. Phase 0 — Planning gate

| ID | Task | Deliverable | Done when | Verify |
|---|---|---|---|---|
| P0.1 | Approve the planning baseline | Written approval of the brief, architecture, and plan | User approves or requests changes | Explicit sign-off |
| P0.2 | Reference pass and design contract | Notes on 2–3 relevant references; refined design-contract table in `ARCHITECTURE.md` | Decisions about hierarchy, density, navigation, controls, responsive behavior, and rejected patterns are recorded | Review notes; no code |
| P0.3 | Baseline verification | Record the starter’s lint, TypeScript, and build status | Existing warnings or failures are known before changes begin | `npm run lint`, `npx tsc --noEmit`, `npm run build` |

**P0.2 status:** Findings delivered on 2026-12-07. The reference evidence, palette/type audit, and refined design contract are in `ARCHITECTURE.md` §7.

**P0.3 status:** Baseline verified on 2026-12-07 before any application changes.

| Check | Command | Result |
|---|---|---|
| Lint | `npm run lint` | Pass — 0 errors, 0 warnings across 2 files |
| TypeScript | `npx tsc --noEmit` (no `typecheck` script yet) | Pass — no diagnostics |
| Production build | `npm run build` | Pass — compiled, type-checked, and prerendered `/` and `/_not-found` |

**Installed versions:** Node 22.19.0, npm 10.9.3, Next.js 16.5.0, React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.3, ESLint 10.16.0, `eslint-config-next` 16.5.0, `@tailwindcss/turbopack` 4.3.3.

**Known gaps (planned, not failures):**

- `lucide-react` is listed in `AGENTS.md` but is not installed (F1).
- There is no `typecheck` script (F1). Use `npx tsc --noEmit` until it exists.
- `typedRoutes` is not enabled (F1). Next.js 16 uses the stable top-level `typedRoutes: true`, not `experimental.typedRoutes`.
- The `(marketing)` route group and the four routes do not exist yet (F4).
- Starter tokens, the Arial override, the dark-mode media query, and the placeholder metadata remain (F2/F6).
- Newsreader is not loaded yet (F2).

The starter is ready for Phase 1.

## 5. Phase 1 — Foundation

| ID | Task | Deliverable | Done when | Verify |
|---|---|---|---|---|
| F1 | Toolchain and config (S) | Install `lucide-react`; add `typecheck` script; enable `typedRoutes` | Dependency resolves; scripts run; typed links compile | `npm ls lucide-react`, `npm run lint`, `npm run typecheck`, `npm run build` |
| F2 | Design tokens and fonts (M) | Replace starter tokens in `app/globals.css`; add Newsreader; remove Arial override and dark-mode media query; add base focus, selection, and reduced-motion styles | Semantic utilities resolve; no raw hex in components; build passes | Build; inspect computed styles; contrast spot check |
| F3 | UI primitives (M) | `Container`, `Section`, `Eyebrow`, `SectionHeading`, `Button`/`ButtonLink`, `cn` | Primitives render all variants; focus states visible; layout works at four widths | Temporary foundation preview; keyboard check; `npm run build` |
| F4 | Site shell and route placeholders (M) | `(marketing)/layout.tsx`, header, footer, logo, skip link, nav data; minimal h1-only pages for all four routes | All nav links return 200; skip link works; landmarks are correct; shell is consistent | Click every link; keyboard tab order; 320/768/1024/1440 |
| F5 | Mobile navigation (M) | Client `<dialog>` navigation with trigger, close, Escape, focus return, scroll lock, active-route state | Menu is fully keyboard-operable; focus returns correctly; no scroll leak; reduced motion respected | Keyboard-only test at 320 and 768; console check |
| F6 | Metadata and site config (S) | Root metadata, title template, page descriptions, `metadataBase`, `sitemap.ts`, `robots.ts` | Each route has a unique title and description; sitemap and robots resolve | Inspect `<head>`, `/sitemap.xml`, `/robots.txt`; build |

### Foundation gate

Stop for review after F6. Check:

- Tokens and typography match the design direction.
- The shell is consistent on all four placeholder routes.
- Mobile navigation is keyboard-accessible.
- No client boundary exists beyond `MobileNav`.
- `npm run build` passes.

## 6. Phase 2 — Home

| ID | Task | Deliverable | Done when | Verify |
|---|---|---|---|---|
| H1 | Hero and day-plan artifact (M) | `Hero` + `DayPlanPreview` with time-grid motif; replace the foundation preview on `/`; primary and secondary CTAs | Positioning is clear in one screen; artifact is readable and responsive; one `<h1>` | Visual check at four widths; CTA links; `npm run build` |
| H2 | Problem and workflow sections (M) | Editorial problem strip and three-step Plan/Protect/Review workflow with mono timestamps | Copy is specific; hierarchy is clear; no generic three-card grid | Content scan; heading order; mobile check |
| H3 | Feature proof sections (L) | Two or three alternating feature sections with CSS vignettes | Each section proves a concrete outcome; no duplicated UI; vignettes remain legible at 320 px | Reuse review; responsive check; keyboard check |
| H4 | Proof, pricing teaser, closing CTA (M) | Testimonial, product facts, pricing band, shared `ClosingCta` | No fake logo wall; teaser links to `/pricing`; shared CTA is not duplicated | Link audit; responsive check |
| H5 | Home QA gate (L) | Fixes from full page review | Keyboard, contrast, headings, metadata, and four widths pass | `npm run lint`, `npm run typecheck`, `npm run build`; keyboard and Lighthouse/axe |

### Home gate

Stop for review after H5. Confirm the visual direction before repeating it on the other pages.

## 7. Phase 3 — Features

| ID | Task | Deliverable | Done when | Verify |
|---|---|---|---|---|
| FT1 | Intro and in-page navigation (S) | `PageIntro` usage; anchor links to Plan, Protect, and Review | Anchors work without JavaScript; `scroll-margin-top` clears the header; focus is visible | Keyboard tab and anchor test; mobile check |
| FT2 | Three feature groups (L) | Plan, Protect, and Review groups with concrete copy and vignettes | Each group names capabilities and outcomes; layout alternates; no uniform card grid | Responsive check; content review |
| FT3 | Comparison table and integration strip (M) | “Where it fits” table, generic integration categories, closing CTA | Table has caption and scoped headers; mobile scroll region is labeled and keyboard-focusable; no fake partner logos | Keyboard and screen-reader semantics check; 320 px check |
| FT4 | Features QA gate (L) | Fixes from full page review | Keyboard, contrast, headings, metadata, table, and four widths pass | `npm run lint`, `npm run typecheck`, `npm run build`; Lighthouse/axe |

## 8. Phase 4 — Pricing

| ID | Task | Deliverable | Done when | Verify |
|---|---|---|---|---|
| PR1 | Plan data and plan cards (M) | `lib/pricing.ts`; pricing intro; server-rendered plan cards; closing CTA | Prices and limits come from one source; cards are readable; CTAs have real destinations | Typecheck; content review; responsive check |
| PR2 | Billing toggle (M) | Client `BillingToggle` with radio group and server-rendered monthly/annual grids | Keyboard works; selected period and savings are announced; prices change; no layout shift | Keyboard test; accessibility tree; visual check |
| PR3 | Comparison table and FAQ (L) | Grouped comparison table; five native `<details>` FAQs; closing CTA | Table semantics and mobile scroll work; FAQ works without JavaScript | Keyboard test; 320 px check; screen-reader semantics |
| PR4 | Pricing QA gate (L) | Fixes from full page review | Keyboard, contrast, toggle, table, FAQ, metadata, and four widths pass | `npm run lint`, `npm run typecheck`, `npm run build`; Lighthouse/axe |

### Page gate

Stop for review after PR4. Confirm pricing clarity and the interactive pattern before moving to About.

## 9. Phase 5 — About

| ID | Task | Deliverable | Done when | Verify |
|---|---|---|---|---|
| A1 | Mission and principles (M) | About intro and four principles | Point of view is specific; hierarchy is clear; copy avoids generic mission language | Content review; responsive check |
| A2 | Story, timeline, team, and CTA (L) | Story/timeline, four typographic portraits, “how we work” statements, closing CTA | Timeline is consistent; portraits are legible at 320 px; no stock photos; CTA works | Responsive check; link audit |
| A3 | About QA gate (L) | Fixes from full page review | Keyboard, contrast, headings, metadata, and four widths pass | `npm run lint`, `npm run typecheck`, `npm run build`; Lighthouse/axe |

## 10. Phase 6 — Polish and release

| ID | Task | Deliverable | Done when | Verify |
|---|---|---|---|---|
| R1 | Final metadata and social preview (S) | Unique page metadata; sitemap and robots; optional OG image only if approved | Every route has title, description, and social fields; sitemap is correct | Inspect `<head>`, sitemap, robots; build |
| R2 | 404 and error states (M) | Branded `not-found.tsx` and `error.tsx` | Unknown routes show the branded 404; error boundary resets and links home | Visit unknown route; temporarily trigger an error, then revert |
| R3 | Accessibility audit and fixes (L) | Keyboard, focus, semantics, contrast, reduced motion, 200% zoom | Targeted WCAG 2.2 AA checks pass; any remaining limitation is documented honestly | Lighthouse/axe; keyboard-only pass; zoom check |
| R4 | Responsive audit and fixes (L) | 320, 768, 1024, 1440, and landscape phone review | No unintended horizontal scroll; tables scroll intentionally; type and controls remain readable | Browser checks at all widths |
| R5 | Performance audit and fixes (L) | Client-boundary review, font check, Lighthouse run | Only approved client islands; no unused font; targets met or deviations explained | Production build; Lighthouse; build output review |
| R6 | Copy and link audit (M) | Consistent voice, no lorem ipsum, no dead links, README updated with project docs | Every link resolves; copy is consistent across pages | Link audit; content read-through |
| R7 | Final verification and demo (L) | Clean final build and walkthrough | All checks pass; known issues are listed honestly | `npm run lint`, `npm run typecheck`, `npm run build`; demo |

## 11. Checkpoints and approval gates

| Gate | After | Review focus |
|---|---|---|
| Planning | P0.3 | Requirements, architecture, design direction, roadmap |
| Foundation | F6 | Tokens, typography, shell, mobile navigation, client boundaries |
| Home | H5 | Visual direction, hero composition, responsive quality |
| Pages complete | A3 | Consistency across all four pages, content quality |
| Release | R7 | Accessibility, performance, metadata, final build |

Implementation pauses at each gate until the user approves or requests changes.

## 12. Risks and dependencies

- **Dependency:** user approval of the planning baseline.
- **Dependency:** a short reference pass before visual implementation.
- **Risk:** design drift toward generic SaaS patterns. Mitigation: design contract, token discipline, page gates.
- **Risk:** client-boundary creep. Mitigation: only `MobileNav` and `BillingToggle` are approved.
- **Risk:** inaccessible custom interactions. Mitigation: native `<dialog>`, native radio group, native `<details>`, real tables.
- **Risk:** Next.js 16 API differences. Mitigation: read the bundled versioned docs before each phase.
- **Risk:** contrast of the clay accent. Mitigation: verify before using it for small text.
- **Risk:** scope creep into auth, CMS, blog, dark mode, or analytics. Mitigation: the non-goals in the brief are part of the definition of done.

## 13. Out of scope for this plan

- Real authentication, billing, checkout, or email delivery.
- A logged-in product UI or dashboard.
- CMS, MDX blog, docs site, or changelog.
- Dark mode, internationalization, analytics, or A/B testing.
- Real integrations, partner logos, or customer logos.
- Stock photography or custom illustration assets.
- UI kit, animation library, global state library, Storybook, or a new test framework.

