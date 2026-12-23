# FocusFlow — Architecture

**Status:** v0.2 — implemented; static export and GitHub Pages CI/CD added

**Last updated:** 2026-12-24

**Related:** [PROJECT_BRIEF.md](./PROJECT_BRIEF.md) · [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) · [CI_CD.md](./CI_CD.md)

## 1. Context and constraints

FocusFlow is a four-page marketing site built on the existing Next.js starter.

| Constraint | Current reality | Consequence |
|---|---|---|
| Framework | Next.js `16.5.0`, App Router | Use route folders, layouts, and Server Components |
| React | React `19.3.1` | Server/Client boundary is explicit and first-class |
| Language | TypeScript with `strict: true` | No `any`; model content and props explicitly |
| Styling | Tailwind CSS `4.3.3`, CSS-first | Define design tokens in `globals.css`, not a JS config |
| Rendering | `output: "export"`, `basePath`, `trailingSlash: true` | `next build` pre-renders the four pages, 404, error boundary, `robots.txt`, and `sitemap.xml` to `out/` as directory indexes; GitHub Pages serves the static files with no Node.js runtime |
| Rendering mode | Static export only | Next.js server-only features and PPR/cache/prefetch flags that reject `output: "export"` are not enabled; `app/robots.ts` and `app/sitemap.ts` declare `dynamic = "force-static"` |
| Node.js | Node.js 24 LTS in `.nvmrc`; `engines.node >=24.0.0` | CI installs Node 24 and caches npm; GitHub Pages serves static files without a Node runtime |
| Backend | None | No auth, database, API routes, or checkout |
| Verification | `lint`, self-contained `typecheck` (`next typegen && tsc --noEmit`), and static-export `build` scripts exist; no test framework | CI runs `npm ci`, lint, typecheck, and build; static-output checks act as the build gate |
| CI/CD | `.github/workflows/ci-cd.yml` | PR verification, verified static artifact upload, and official GitHub Pages deployment from `main`; see [CI_CD.md](./CI_CD.md) |
| Icons | `lucide-react` is installed | Use named imports only; decorative icons `aria-hidden`, icon-only controls need `aria-label` |

The architecture is intentionally small. The goal is a polished marketing site that demonstrates correct boundaries, tokens, accessibility, and responsive behavior, not a miniature SaaS product.

Static export replaced the initial PPR design from earlier drafts. `cacheComponents` and `partialPrefetching` are not enabled because Next.js does not support them with `output: "export"`; the two metadata route handlers opt into static generation with `export const dynamic = "force-static"`.

## 2. System shape

```text
Browser
  └─ Next.js App Router (pre-rendered at build time)
      ├─ Root layout
      │   ├─ <html lang="en">
      │   ├─ next/font variables
      │   └─ global metadata
      └─ (marketing) layout
          ├─ skip link
          ├─ SiteHeader
          │   └─ MobileNav (client island)
          ├─ <main id="main-content">
          │   ├─ Home
          │   ├─ Features
          │   ├─ Pricing
          │   │   └─ BillingToggle (client island)
          │   └─ About
          └─ SiteFooter
```

There is no API layer. Content is local, typed, and static. The only browser state is navigation visibility and the selected billing period. `next build` emits the whole shell as static files in `out/`; GitHub Pages serves the uploaded artifact with no Node.js process in production.

## 3. Route map

| Route | File | Rendering | Page-specific client code |
|---|---|---|---|
| `/` | `app/(marketing)/page.tsx` | Static | None |
| `/features` | `app/(marketing)/features/page.tsx` | Static | None |
| `/pricing` | `app/(marketing)/pricing/page.tsx` | Static | `BillingToggle` |
| `/about` | `app/(marketing)/about/page.tsx` | Static | None |
| Unknown route | `app/not-found.tsx` | Static | None |
| Runtime error | `app/error.tsx` | Static shell + client error boundary | Required by React |

The route group `(marketing)` keeps the URL clean while allowing a future `(app)` or `(auth)` group to have a different shell.

Every route is exported as static HTML in `out/`; only the client islands hydrate. `robots.txt` and `sitemap.xml` are static metadata-route outputs generated at build time.

## 4. Rendering strategy

### Server-first

Every page, section, and content component is a Server Component by default. Components only become Client Components when they need state, event handlers, effects, or browser APIs.

### Static export

`next.config.ts` sets `output: "export"`, so every page and metadata route is rendered at build time into `out/`. For GitHub Pages, `next.config.ts` also reads `basePath` from `NEXT_PUBLIC_BASE_PATH` and sets `trailingSlash: true`: the workflow passes `/<repo>` for project sites (empty for `<owner>.github.io` sites), so exported links, CSS, JavaScript, and fonts live under `/focus-flow/` and pages emit `features/index.html`, `pricing/index.html`, and `about/index.html` for trailing-slash routes. `public/.nojekyll` is copied into the export so `_next/` assets are served directly. The marketing pages must remain prerenderable:

- No `cookies()`, `headers()`, `searchParams`, or request-time data.
- No `Date.now()`, `Math.random()`, or locale-dependent output during render.
- No remote fetches.
- No `use cache` needed because there is no data layer.

This keeps every page exportable as static HTML and cacheable by any static host. `cacheComponents` and `partialPrefetching` from the initial draft are not enabled because Next.js does not support them with static export. `app/robots.ts` and `app/sitemap.ts` export `dynamic = "force-static"` so their metadata routes are collected during export. Server-only Next.js APIs (Route Handlers, Server Actions, ISR, request-time rendering, and runtime image optimization) are out of scope for this static deployment; adding a request-time feature requires revisiting the deployment design.

### Client boundaries

| Client component | Why it is client | Scope | Design |
|---|---|---|---|
| `MobileNav` | Open/close state, dialog behavior, focus return, active-route state | Shared header navigation | Native `<dialog>` with a labeled close button; also renders the desktop link row so one island owns the pathname |
| `BillingToggle` | Selected billing period | Pricing only | Radio group; server-rendered plan grids passed as children |
| `app/error.tsx` | React error boundary requirement | Global failure state | Friendly message, reset button, link home |

No other component should need `"use client"`.

### Pricing toggle composition

The pricing page stays mostly server-rendered:

```text
PricingPage (server)
  └─ BillingToggle (client)
       ├─ monthly plan grid (server-rendered ReactNode)
       └─ annual plan grid (server-rendered ReactNode)
```

`BillingToggle` owns only the selected period. The plan grids are built on the server and passed in as children, so plan cards and their content do not enter the client bundle. The trade-off is that both grids exist in the RSC payload; the content is small and duplication is acceptable.

### Mobile navigation

Use a native `<dialog>` rather than a custom focus trap:

- The trigger is a `<button>` with `aria-haspopup="dialog"` and `aria-expanded`.
- The dialog is labeled by its heading.
- Escape closes it; the close button is explicit.
- Focus returns to the trigger on close.
- Body scroll is locked while open.
- Selecting a route closes the dialog.
- `aria-current="page"` marks the active route.

This uses browser-managed focus behavior and avoids a hand-rolled trap. The trade-off is some styling work for the dialog backdrop and open/close state sync.

### Navigation and links

- Internal navigation uses `next/link`.
- Enable `typedRoutes` so hrefs are checked at compile time.
- External and `mailto:` links use plain `<a>`.
- No `#` placeholder links; every CTA has a real destination.
- Header: four nav links (Home, Features, Pricing, About) plus one “Start free” CTA. No fake sign-in link.
- Header is sticky with a solid paper background and a 1 px bottom line. No blurred glass.
- Active route uses `aria-current="page"`; mobile navigation becomes the dialog below 768 px.

## 5. File and component organization

```text
app/
├─ layout.tsx                 # html/body, fonts, global metadata
├─ globals.css                # Tailwind import, design tokens, base styles
├─ not-found.tsx              # Branded 404
├─ error.tsx                  # Global error boundary
├─ sitemap.ts                 # Four routes
├─ robots.ts                  # Allow all
└─ (marketing)/
   ├─ layout.tsx              # Skip link, header, main, footer
   ├─ page.tsx                # Home
   ├─ features/page.tsx
   ├─ pricing/page.tsx
   └─ about/page.tsx

components/
├─ site/
│  ├─ site-header.tsx
│  ├─ site-footer.tsx
│  ├─ mobile-nav.tsx          # client
│  ├─ skip-link.tsx
│  └─ logo.tsx
├─ ui/
│  ├─ button.tsx              # Button + ButtonLink + shared styles
│  ├─ container.tsx
│  ├─ section.tsx
│  ├─ section-heading.tsx
│  ├─ eyebrow.tsx
│  └─ surface.tsx
└─ marketing/
   ├─ closing-cta.tsx         # Shared across pages
   ├─ page-intro.tsx          # Shared page intro pattern
   ├─ home/
   │  ├─ hero.tsx
   │  ├─ day-plan-preview.tsx
   │  ├─ problem.tsx
   │  ├─ workflow.tsx
   │  ├─ feature-proof.tsx
   │  ├─ testimonial.tsx
   │  └─ pricing-teaser.tsx
   ├─ features/
   │  ├─ feature-group.tsx
   │  ├─ comparison.tsx
   │  └─ content.ts
   ├─ pricing/
   │  ├─ plan-card.tsx
   │  ├─ plan-grid.tsx
   │  ├─ billing-toggle.tsx   # client
   │  ├─ trial-note.tsx
    │  ├─ comparison-table.tsx
   │  └─ faq.tsx
   └─ about/
      ├─ principles.tsx
      ├─ story.tsx
      ├─ team.tsx
       ├─ working.tsx
      └─ content.ts

lib/
├─ site.ts                    # Site metadata, nav, footer links
├─ metadata.ts                # Shared page metadata (canonical, social)
├─ pricing.ts                 # Plan, comparison, FAQ data
└─ cn.ts                      # Tiny class-name helper
```

### Dependency rules

```text
app/*                 → components/*, lib/*
components/site/*     → components/ui/*, lib/*
components/marketing/* → components/ui/*, lib/*, local page files
components/ui/*       → lib/cn only
lib/*                 → no React or UI imports
```

- No barrel files initially. Direct imports are clearer and avoid cycles.
- `components/ui` must not import marketing content or site navigation.
- Page files compose sections; they should not contain large layout implementations.
- Split components before they reach roughly 200 lines.
- Files use kebab-case; components and types use PascalCase.

### Naming and API style

- Prefer composition over configuration. Pass meaningful children rather than a growing list of variant props.
- `Button` renders an action `<button>`; `ButtonLink` renders navigation. They share one style function rather than a polymorphic `as` prop.
- Add a new UI primitive only after a second real use case appears.
- Props are explicit and serializable when they may cross the server/client boundary.

## 6. Content and data model

There is no CMS in v1. Content is local and typed.

| Location | Owns | Why |
|---|---|---|
| `lib/site.ts` | Site name, description, navigation, footer groups | Shared by every route |
| `lib/metadata.ts` | Per-page title, description, canonical and social fields | One call per route keeps the head complete |
| `lib/pricing.ts` | `Plan`, `BillingPeriod`, comparison rows, FAQs | Shared by Home teaser and Pricing page |
| `components/marketing/<page>/content.ts` | Page-specific structured content | Keeps data next to the sections that render it |
| Section components | Unique prose and layout | Copy that appears once does not need a data abstraction |

**Rules:**

- Use `as const satisfies` where it improves literal types.
- No `any`; derive union types from data where useful.
- Data must be serializable if it may be passed from a Server Component to a Client Component.
- No CMS, MDX, or runtime content fetching in v1.
- Keep prices and plan limits in one place so the Home teaser and Pricing page cannot drift.

## 7. Design system architecture

### Tailwind v4, CSS-first

Tailwind v4 defines tokens in CSS. There is no `tailwind.config.ts` in this project.

- Use `@theme` for static design tokens (colors, radii, shadows, type scale).
- Use `@theme inline` only for values that reference runtime CSS variables, such as `next/font` variables.
- Components use semantic utilities such as `bg-paper`, `text-ink`, `border-line`, and `text-display`. Raw hex values in components are a review failure.
- Keep the default 0.25rem spacing scale. Do not introduce arbitrary pixel values without a documented reason.

### Tokens

```css
@theme {
  --color-paper: #f5f1e8;
  --color-surface: #fffdf8;
  --color-surface-muted: #ece6d9;
  --color-ink: #17211c;
  --color-ink-muted: #58655d;
  --color-brand: #2f6b4f;
  --color-brand-strong: #24513c;
  --color-brand-soft: #dce8df;
  --color-accent: #a64b2a;
  --color-accent-soft: #f5e7df;
  --color-danger: #9f2f2f;
  --color-line: #d8d1c2;
  --color-control-border: #6f7a72;
  --color-focus: #1d5c44;

  --font-sans: var(--font-geist-sans);
  --font-display: var(--font-newsreader);
  /* No monospace type in this system: the utility resolves to Geist Sans. */
  --font-mono: var(--font-geist-sans);

  --text-display: clamp(2.5rem, 6vw, 4.75rem);
  --text-display--line-height: 1.02;
  --text-display--letter-spacing: -0.025em;
  --text-h2: clamp(2rem, 4vw, 3.25rem);
  --text-h2--line-height: 1.05;
  --text-h2--letter-spacing: -0.02em;
  --text-h3: 1.375rem;
  --text-body-lg: 1.125rem;
  --text-body: 1rem;
  --text-small: 0.875rem;
  --text-eyebrow: 0.75rem;

  --radius-control: 0.5rem;
  --radius-card: 0.75rem;
  --radius-panel: 1rem;

  --container-marketing: 75rem;
  --shadow-float: 0 24px 60px -36px rgb(23 33 28 / 0.35);
}
```

The exact values are the P0.2 baseline. Contrast was measured with WCAG relative luminance; see the palette audit below. `--color-line` is decorative only. Interactive boundaries use `--color-control-border`, and errors use `--color-danger`, never the clay accent.

### Typography

| Role | Font | Behavior |
|---|---|---|
| Display / `<h1>` | Newsreader | 40–76 px fluid, 1.02 leading, -0.025em tracking, 400/500 weight |
| Section `<h2>` | Newsreader | 32–52 px fluid, 1.05 leading, -0.02em tracking, one per section |
| Editorial emphasis | Newsreader | Pull quotes, lead-ins, and margin notes at body size or larger; emphasis, not structure |
| Subsection `<h3>` | Geist Sans | Semibold; no display font |
| Body | Geist Sans | 16–18 px, 1.65 leading; 60–75 character line length |
| Small / helper | Geist Sans | Muted color, still ≥ 4.5:1 contrast |
| Eyebrow / label | Geist Sans | Uppercase, 12 px, tracked, short; never body copy |
| Metadata / numbers / metrics | Geist Sans | Same family as body and labels; `tabular-nums` where figures must align |

Rules:

- One `<h1>` per page. Never skip heading levels.
- Do not use heading styles for non-heading text.
- Keep display typography for display content; do not set entire paragraphs in the serif face.
- Newsreader uses 400/500 weights only. Avoid faux-bold.
- **No monospace type anywhere.** There is no monospace family in the system and no monospace fallback in the stack. Labels, metadata, timestamps, numbers, metrics, and buttons all use Geist Sans. The `--font-mono` utility is intentionally mapped to Geist Sans so an accidental `font-mono` cannot reintroduce a monospace face.
- Newsreader is for display headings and editorial emphasis only. Never set labels, metadata, numbers, metrics, or buttons in Newsreader.
- Align figures with `tabular-nums` when values sit in columns or change in place; keep the family Geist Sans.
- Font payload budget: Newsreader 400/500, Geist Sans 400/500/600; Latin subsets only; `display: swap`.
- Use `text-wrap: balance` for display headings and `text-wrap: pretty` for body paragraphs where supported.

### Spacing and layout

- Container: `max-w-marketing` (75rem) with `px-5 sm:px-8 lg:px-10`.
- Section rhythm: choose between 64, 96, and 112 px (`py-16`, `py-24`, `py-28`); do not give every section the same padding.
- Prose measure: 60–75 characters; use a narrower content column inside wide editorial sections.
- Header: 64–72 px desktop, 56–64 px mobile; four nav links plus one primary CTA; solid paper background with a 1 px bottom line. No blurred glass header.
- Use the default 4 px spacing scale; avoid one-off values.
- Marketing pages use asymmetric 5/7 or 7/5 splits at `lg`, not centered stacks of identical cards.
- Mobile-first: base styles target 320 px; enhance at `sm`, `md`, `lg`, and `xl`.
- Target viewports for QA: 320, 768, 1024, 1440 px, plus a landscape phone check.

### Radii, borders, and shadows

- Controls: `rounded-control` (8 px).
- Cards: `rounded-card` (12 px).
- Large panels: `rounded-panel` (16 px).
- Full rounding is reserved for pills, avatars, and small status chips.
- Cards use 1 px borders. The single floating shadow is reserved for the hero product artifact.
- No layered shadow systems.

### Buttons and controls

- Primary: moss fill (`brand`), white text, 8 px control radius, 40–44 px height, 14–15 px/500 label, 16–20 px horizontal padding. Hover uses `brand-strong`; focus uses the global ring.
- Secondary: transparent background, ink text, 1 px `control-border`, same height and radius, or an underlined text link for editorial sections.
- Use one filled primary and one secondary action per section. Do not place two filled buttons side by side.
- Full rounding is reserved for tags, avatars, and small status chips, not primary buttons.
- Icon-only controls require an `aria-label`; decorative icons are `aria-hidden`.
- Disabled controls must remain legible and must not rely on color alone.
- No async controls in v1. If a form is added later, define pending, success, and error states before shipping it.

### Light-only v1

The starter auto-switches colors with `prefers-color-scheme`. That produces an untested second theme. V1 removes the dark media query, sets `color-scheme: light`, and ships one deliberate palette.

Trade-off: no dark mode. Future dark mode requires a token audit, not just inverted colors; the semantic token names make that migration possible later.

### Icons

- Use `lucide-react`, tree-shaken by named imports.
- Stroke width 1.75; sizes 16, 20, or 24 px.
- Decorative icons get `aria-hidden="true"`.
- Icon-only buttons require an `aria-label`.
- Icons support meaning; they do not replace labels.

### Imagery

- No stock photography.
- Product vignettes are semantic HTML and CSS: time rulers, capacity bars, task rows, focus timers.
- Team portraits are typographic: initials, name, role, and one line of perspective.
- If real images are added later, use `next/image` with explicit dimensions and meaningful alt text.
- Vignettes must be readable at 320 px and must not become a wall of tiny fake UI text.

### Reference pass (P0.2)

Three references were inspected live at a 912–1000 px viewport, using computed styles, DOM structure, CTA and navigation behavior, and CSS breakpoint signals. Mobile behavior was inferred from navigation triggers and responsive rules; it was not a full device-lab screenshot pass.

| Reference | What it demonstrates | Observed at ~912–1000 px |
|---|---|---|
| [Basecamp](https://basecamp.com/) | Editorial confidence, human voice, dense social proof | Graphik sans; 84 px static header; dark charcoal ground; bold, tightly tracked headlines; square buttons; nav collapses to “Open navigation” at tablet width; 7 h2 sections, 69 `<img>` elements, ~1,250 words |
| [Linear](https://linear.app/) | Product-led precision, calm hierarchy, strong proof | Inter Variable; 56 px h1 / 40 px h2, weight 510; near-black ground; 72.8 px fixed header; 128 px section rhythm; pill CTAs 32–44 px; 7 h2 sections, 39 `<img>` elements, ~1,230 words |
| [Craft](https://www.craft.do/) | Warm editorial ground, serif display, compact shell | Untitled Serif 58 px h1, Untitled Sans 16 px body; warm off-white `#fcf9f7`; 52 px fixed header; 36 px black pill CTAs; 48–60 px section rhythm; 8 h2 / 31 h3, 187 `<img>` elements, ~820 words |

#### What to borrow structurally

- **A slim, predictable shell.** Linear and Craft keep the header between 52 and 73 px, with four or five navigation items and one primary CTA. FocusFlow should use a 64–72 px desktop header, a 56–64 px mobile header, four nav links, and one “Start free” CTA.
- **A single, strong hero.** Linear’s left-aligned display headline and Craft’s serif headline both establish hierarchy immediately. FocusFlow should use a left-aligned, asymmetric 5/7 hero with one product artifact in the first viewport, not a centered stack.
- **Warm paper with crisp product surfaces.** Craft validates a warm ground and serif display, but keeps product imagery crisp. FocusFlow should use paper as the page ground and `surface` white for the day-plan artifact so the page does not become a monotone sepia wash.
- **One primary and one secondary action.** Linear and Craft keep the action hierarchy obvious. FocusFlow should use one moss-filled primary button and one underlined text link per section, not two competing filled buttons.
- **Editorial voice with specific proof.** Basecamp earns attention through opinionated copy and customer language. FocusFlow should use one specific testimonial and two or three product facts, not a testimonial wall.
- **Variable section rhythm.** Linear’s 128 px spacing and Craft’s 48–60 px spacing show that a single uniform padding value is not required. FocusFlow should vary between 64, 96, and 112 px and let content density set the rhythm.
- **A compact mobile navigation model.** All three references collapse or simplify navigation at narrow widths. FocusFlow’s four-link nav can stay visible longer than Basecamp’s, but should become the dialog below 768 px.

#### What to avoid

- **Dark-only, glow, and spotlight effects.** Linear’s monochrome atmosphere is excellent for its brand but would make FocusFlow feel like a different product.
- **Animated blur or entrance effects.** Linear’s initial hero was visually blurred during animation; this adds motion cost and can obscure content. FocusFlow uses state transitions only.
- **Testimonial walls, star ratings, and carousel collages.** Basecamp’s density is persuasive but would overwhelm FocusFlow’s calmer promise.
- **Media-heavy hero collages.** Craft has 187 `<img>` elements in the DOM; FocusFlow needs one readable CSS vignette per idea, not a gallery.
- **Pill buttons for everything.** Linear and Craft use pill CTAs well, but FocusFlow’s “workshop” character is better served by 8 px control radii and fewer rounded shapes.
- **A centered serif hero that becomes a lifestyle brand.** Warm paper and serif type can drift into generic “calm app” styling. FocusFlow must keep the time-grid/field-note motif and functional product evidence.
- **Oversized type that delays proof.** An 84 px display headline can push the product artifact below the fold. FocusFlow caps display type at 76 px and keeps the artifact in the first viewport.
- **Uniform 3-card feature grids and icon soup.** None of the references rely on that pattern; it remains the default AI aesthetic to reject.

#### Evaluation of “Quiet workshop / editorial field notes”

The direction is viable, but it needs a stronger structural signature to avoid becoming a Craft-like warm-serif clone. The refined version is:

> **Quiet workshop / field notes with a time-grid spine.**

- Keep the warm paper, ink, moss, and clay palette.
- Keep Newsreader for display and Geist Sans for body/UI.
- Add a recurring **time-grid motif**: vertical time rules, capacity bars, sans-set tabular timestamps, margin annotations, and status stamps.
- Use the motif to label the product loop, not as decoration: `08:30 / PLAN`, `11:00 / PROTECT`, `16:30 / REVIEW` on Home and Features.
- Keep product vignettes crisp and functional; the page should feel like a working day plan, not a stationery catalogue.
- Use asymmetric grids and left alignment; avoid centered editorial layouts that read as a magazine.

This is a deliberate differentiation from all three references: Basecamp is dense and dark, Linear is precise and dark, Craft is warm and media-rich. FocusFlow is warm, text-led, time-structured, and deliberately quieter.

#### Palette and typography audit

Contrast was calculated with WCAG relative luminance. Pairs used for text or UI must meet their thresholds; decorative lines are exempt.

| Pair | Ratio | Result |
|---|---|---|
| Ink `#17211c` on paper `#f5f1e8` | 14.66:1 | Pass |
| Muted ink `#58655d` on paper | 5.42:1 | Pass |
| Brand `#2f6b4f` on paper | 5.58:1 | Pass |
| White on brand | 6.29:1 | Pass |
| Accent `#a64b2a` on paper | 5.09:1 | Pass |
| Accent on old accent-soft `#f1ddd1` | 4.37:1 | Fail for normal text |
| Accent on revised accent-soft `#f5e7df` | 4.75:1 | Pass |
| Control border `#6f7a72` on surface | 4.39:1 | Pass for UI (≥ 3:1) |
| Focus `#1d5c44` on paper | 6.99:1 | Pass |
| Line `#d8d1c2` on paper | 1.35:1 | Decorative only |
| Danger `#9f2f2f` on paper | 6.38:1 | Pass |

Adjustments made:

- Lightened `--color-accent-soft` from `#f1ddd1` to `#f5e7df` so accent text on accent-soft passes 4.5:1.
- Added `--color-danger: #9f2f2f` so errors are not confused with clay annotations.
- Kept `--color-line` decorative; interactive boundaries use `--color-control-border`, which passes 3:1.
- Capped display type at 4.75rem (76 px), changed display leading to 1.02, and tightened tracking to -0.025em. This keeps the hero strong without pushing proof below the fold.
- Kept body text at 16 px minimum, with 18 px for lead paragraphs. Body line length should stay around 60–75 characters.
- No monospace type anywhere. Timestamps, capacity numbers, and field-note labels use Geist Sans with `tabular-nums` where alignment matters.
- Newsreader uses 400/500 weights only. Avoid faux-bold and avoid setting paragraphs in the serif face.

#### Refined design contract

| Page | Job | Primary action | Structural pattern to borrow | States | Responsive rule | Reject |
|---|---|---|---|---|---|---|
| Home | Explain the product and create desire | Start free | Left-aligned 5/7 hero with one day-plan artifact; time-grid motif; one quote and two facts | Default, hover, focus, mobile nav | Single column < md; asymmetric ≥ lg; artifact stays in first viewport | Centered gradient hero, testimonial wall, carousel, logo wall |
| Features | Prove the three-stage loop | See pricing / Start free | Alternating text/vignette groups; in-page anchors; real comparison table | Anchor focus, table scroll, keyboard | Stacked < lg; alternating ≥ lg; table scroll region | Uniform feature-card grid, icon soup, fake integrations |
| Pricing | Make the plan choice clear | Choose a plan | Three plan cards, one billing toggle, real comparison table, native FAQ | Monthly/annual, FAQ open/closed, table scroll | Cards stack; table scrolls with a labeled region | Fake urgency, hidden fees, crossed-out fake prices |
| About | Build trust in the team | See how it works / Say hello | Editorial mission/principles; timeline; typographic portraits; no stock photos | Default, focus | Two-column ≥ lg; single column < md | Generic founding story, stock team photos, investor logos |

**Content density budget:** Home 600–800 words; Features 800–1,000; Pricing 600–800; About 500–700. Six or seven `<h2>` sections per page at most. This keeps the site text-led without becoming a wall of copy.

**Shell budget:** 64–72 px desktop header; 56–64 px mobile header; four nav links plus one primary CTA; 1 px bottom line; solid paper background. No blurred glass header.


## 8. Accessibility architecture

Target: **WCAG 2.2 AA**.

### Structure

- `<html lang="en">`.
- Skip link is the first focusable element and targets `#main-content`.
- Header uses `<header>`; primary navigation uses `<nav aria-label="Main navigation">`; footer uses `<footer>`.
- One `<main id="main-content" tabIndex={-1}>` per page.
- One `<h1>` per page; heading order is sequential.
- Links look like links; buttons look like buttons. No clickable `<div>`s.

### Focus

- Global `:focus-visible` ring: 2 px `--color-focus`, 2 px offset.
- Never remove focus outlines.
- Focus order follows visual order.
- Mobile dialog returns focus to its trigger.
- Anchor navigation accounts for sticky header height with `scroll-margin-top`.

### Mobile navigation

- Trigger: `<button aria-haspopup="dialog" aria-expanded={...} aria-controls="mobile-nav">`.
- Dialog: native `<dialog>`, labeled by its heading, with a close button.
- Escape closes; focus returns to the trigger.
- Background scroll is locked while open.
- Route selection closes the dialog.
- Active route uses `aria-current="page"`.
- No custom focus trap; browser behavior is the baseline.

### Pricing toggle

- Native radio inputs inside a `<fieldset>` with a visually hidden `<legend>`.
- Labels are the visible segmented-control options.
- Both monthly and annual values are present; only the selected grid is rendered.
- A polite live region announces the selected period and the annual savings.
- The layout must not shift when the period changes.
- Keyboard behavior is native: arrow keys move within the radio group.

### Tables

- Real `<table>` with `<caption>` and `<th scope="col">` / `<th scope="row">`.
- The comparison table sits inside a labeled scroll region on narrow screens.
- If the region scrolls, it is keyboard-focusable and has an accessible name.
- Do not replace the table with a visual grid that loses row/column relationships.

### FAQ

- Native `<details>` / `<summary>`; no JavaScript.
- Summary has a visible focus state and a clear open/closed affordance.
- Content remains readable at 200% zoom.

### Contrast and color

- Normal text ≥ 4.5:1; large text ≥ 3:1.
- Interactive control boundaries ≥ 3:1 against their background.
- Clay accent is verified before use on small text; restrict it to large text, rules, and decorative accents if it falls short.
- Color is never the only indicator of state.

### Motion, zoom, and reflow

- Respect `prefers-reduced-motion`; disable non-essential transitions.
- No autoplaying media, parallax, or scroll-jacking.
- Test at 200% zoom and 320 px width.
- Intentional horizontal scrolling is limited to the labeled comparison table.

### Verification

No new test framework. Use:

- Keyboard-only tab pass on every page.
- Browser accessibility tree and console check.
- Lighthouse and axe in the browser.
- Manual contrast spot checks.
- Screen-reader smoke test where available.

## 9. SEO and metadata

- Root `metadata` defines `metadataBase`, a title template, a description, Open Graph fields, and Twitter card fields.
- Use `https://focusflow.example` as the fictional base URL. The `.example` TLD is reserved and cannot imply a real company.
- Each page exports its own `metadata` with a unique title and description.
- `app/sitemap.ts` lists the four routes.
- `app/robots.ts` allows crawling; this is a public marketing site.
- Semantic headings, landmarks, and descriptive link text carry more weight than keyword repetition.
- A generated Open Graph image is a stretch task, not a first-release requirement. If added, it uses `ImageResponse` and the same tokens.

## 10. Performance budget

The architecture is designed for a small client bundle:

- Static prerendering for all four routes.
- No client-side data fetching.
- Two application client islands, both small.
- No UI, animation, or state library.
- Lucide icons imported by name so unused icons are tree-shaken.
- Fonts self-hosted through `next/font` with `display: swap` and Latin subsets.
- No image payload in the first release; product vignettes are CSS and HTML.
- CSS is generated by Tailwind and limited to tokens and classes actually used.

Targets on a production build:

- Lighthouse Performance ≥ 95, Accessibility 100, Best Practices ≥ 95, SEO 100.
- LCP < 2.5 s, CLS < 0.1, INP < 200 ms in lab checks.
- No layout shift when the billing period changes or the mobile dialog opens.

These are targets, not claims. Report the actual numbers after measuring.

## 11. Error, loading, and empty states

This site has no remote data, so traditional loading and empty states are mostly not applicable. That is a deliberate result of the architecture, not an omission.

| State | Handling |
|---|---|
| Page not found | Branded `app/not-found.tsx` with links to Home, Features, and Pricing |
| Runtime error | `app/error.tsx` with a plain explanation, reset button, and Home link |
| Mobile nav | Immediate open/closed state; no spinner |
| Pricing toggle | Immediate local state; no spinner or skeleton |
| Future forms | Add validation, pending, success, and error states when a form is introduced |

Interactive components must have visible hover, focus, active, and disabled states as applicable.

## 12. Tooling and verification

| Check | Command | When |
|---|---|---|
| Runtime | Node.js 24 LTS via `.nvmrc` (`engines.node >=24.0.0`) | Local development and CI; `actions/setup-node` reads `.nvmrc` |
| Install | `npm ci` | Clean checkout and CI; uses `package-lock.json` |
| Lint | `npm run lint` | Every task; CI `verify` |
| TypeScript | `npm run typecheck` (`next typegen && tsc --noEmit`) | Every task after foundation and CI `verify`; self-contained on a clean checkout with no `.next` directory |
| Production build | `npm run build` (static export to `out/`) | Each phase gate, before release, and CI `verify`; metadata routes declare `force-static` |
| Preview export | `npx serve out` (or any static file server) | After `npm run build` for local review; there is no `start` script and `next start` is unsupported with static export |
| Dev server | `npm run dev` | Visual and keyboard checks |
| Accessibility | Browser Lighthouse / axe | Page QA gates and final audit |
| Responsive | Browser at 320/768/1024/1440 | Page QA gates and final audit |
| CI/CD | `.github/workflows/ci-cd.yml` | PRs to `main`, pushes to `main`, and manual dispatch from `main`; see [CI_CD.md](./CI_CD.md) for GitHub Pages setup, deployment, and recovery |

No test runner, Storybook, Prettier, or extra lint plugin is added in v1. If the project later needs automated component tests, that is a separate decision with its own trade-offs. The automated CI gate is therefore `npm ci`, lint, route-aware type checking, the static-export build, and static-output checks.

## 13. Decision log

| Decision | Alternatives considered | Why chosen | Trade-off |
|---|---|---|---|
| Use a `(marketing)` route group | Put header/footer in root layout | Keeps marketing chrome separate from a future app shell | One extra layout layer |
| Server-first, static pages | Client-rendered SPA-style marketing site | Faster, simpler, better caching and SEO | Some interactivity needs explicit client islands |
| Tailwind v4 CSS-first tokens | `tailwind.config.ts` theme extension | Native to the installed version; fewer config files | Tokens live in CSS, less discoverable to some developers |
| Light-only v1 | Automatic dark mode from the starter | One deliberate, tested palette | No dark mode until a later token audit |
| CSS product vignettes | Screenshots or stock illustrations | Crisp at every width, accessible, no asset pipeline | More markup and a risk of looking like fake UI |
| Minimal dependencies | UI kit, animation library, state library, icon package alternatives | Smaller bundle, clearer learning, fewer upgrade surfaces | More manual component and QA work |
| Install `lucide-react` | Inline SVG only | Matches project instructions, tree-shakeable, consistent icons | One dependency; still verify named imports |
| Native `<dialog>` for mobile nav | Hand-rolled focus trap or third-party drawer | Browser-managed focus and Escape behavior | Styling and state sync take care |
| RSC composition for pricing toggle | Make the whole pricing grid client-rendered; use URL state | Keeps plan cards server-rendered and the client bundle small | Both grids exist in the RSC payload |
| Enable `typedRoutes` | Plain string hrefs | Compile-time link safety | Generated types add a small amount of friction |
| Colocate page content data | One global content dump or a CMS | Keeps structured data near its rendering sections | Some duplication of small type definitions |
| Fictional CTAs to pricing/mailto | Build fake auth or checkout | Honest scope for a demo; no dead links | Not a real conversion funnel |
| No test framework in v1 | Add Vitest/Playwright now | The skill says use existing tooling; avoid scope creep | Manual regression checks are required |
| Warm paper + serif display, differentiated by a time-grid/field-note motif | Generic editorial warm-serif site | Craft validates the palette and serif, but FocusFlow needs a product-specific signature | The motif must stay functional; it can become decorative noise |
| Cap display type at 76 px | A larger 84 px+ hero | Keeps the day-plan artifact in the first viewport | Slightly less dramatic headline |
| Two-font system: Newsreader + Geist Sans | A third monospace family for timestamps and labels | One family pair covers display, editorial emphasis, body, labels, and metrics; monospace was reading as code rather than as a quiet field note | Less visual distinction between labels and body; hierarchy must come from size, weight, tracking, and color |
| Separate `--color-danger` token | Reuse the clay accent for errors | Clay is an annotation color; errors need their own semantic token | One more token to maintain |
| Static export to GitHub Pages | Self-managed Node server (`next start`), self-managed Nginx, object storage/CDN | All routes are build-time static; no production Node runtime; no separate host or credentials; official Pages actions handle publishing | Requires project-site `basePath` and `trailingSlash`, has no custom response headers, and relies on GitHub Pages settings; Next.js server-only features and flags incompatible with `output: "export"` are unavailable |
| GitHub Actions CI/CD with official Pages actions | Separate `workflow_run` deploy workflow, third-party deploy actions, Vercel or another managed platform, self-managed SSH rollout | Build once on `main`, upload `out/` as the Pages artifact, deploy from a least-privilege scoped job, no extra dependencies or deployment secrets | GitHub Pages must be enabled once in repository settings; custom domain, caching headers, and on-host rollback are outside this workflow |

## 14. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Design drifts into generic AI aesthetic | Complete the reference pass, follow the design contract, review tokens and layouts at each page gate |
| Editorial direction becomes a Craft-like warm-serif clone | Use the time-grid/field-note motif, moss/clay accents, asymmetric grids, and functional product vignettes |
| Font payload or family drift | Two families only: Newsreader and Geist Sans; Latin subsets and only the listed weights; the mono utility resolves to Geist Sans |
| Oversized type pushes proof below the fold | Cap display type at 76 px and keep the hero artifact in the first viewport |
| Decorative line color used for interactive boundaries | Use `--color-control-border` for controls; reserve `--color-line` for non-interactive edges |
| Client boundary creep | Keep the approved island list; review every `"use client"` addition |
| Mobile navigation focus bugs | Use native `<dialog>`; test keyboard, Escape, and focus return |
| Pricing toggle accessibility | Native radio group, live region, no layout shift, keyboard test |
| Comparison table breaks on mobile | Labeled scroll region with a visible cue; test at 320 px |
| Font loading causes layout shift | `next/font`, `display: swap`, consistent fallback metrics, verify CLS |
| Clay accent loses contrast on tinted surfaces | Use the revised accent-soft `#f5e7df`; verify any new tinted pair; keep clay for text and annotations |
| Danger and accent colors are visually confused | Keep clay for annotations and `--color-danger` for errors; never use color alone to signal failure |
| Over-abstraction of UI primitives | Add a primitive only after a second real use |
| Next.js 16 API differences | Read the versioned docs in `node_modules/next/dist/docs/` before each implementation phase |
| Static export removes server-only Next.js features | Keep request-time data out of the marketing site; choose a Node/serverless target in a new change if dynamic features are needed |
| GitHub Pages base path, trailing-slash behavior, or `404.html` drifts | Keep `NEXT_PUBLIC_BASE_PATH` wired from the workflow, `trailingSlash: true`, and static-output checks for directory indexes; follow [CI_CD.md](./CI_CD.md) |
| Deployment token overreach or broken Pages publication | Keep workflow defaults read-only, grant `pages: write` and `id-token: write` only to `deploy`, use official pinned actions, and verify Pages is set to GitHub Actions |
| Scope creep into auth, CMS, blog, or dark mode | Keep the non-goals visible in the brief and plan |

## 15. Deferred work

- Dark mode and a full token audit for it.
- CMS or MDX content authoring.
- Real authentication, billing, and checkout.
- Analytics and experimentation.
- Blog, docs, changelog, and customer portal.
- Internationalization.
- Automated component and end-to-end tests.
- Storybook or a separate design-system documentation site.
- Generated Open Graph images.
- Real photography or custom illustration.
- Real third-party integrations and partner logos.

