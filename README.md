# FocusFlow

A four-page marketing site for FocusFlow, a fictional SaaS product for people
who want a realistic, protected day instead of another task list that ignores
the calendar.

This is a learning project: the product, company, team, and prices are invented,
and the code is written to practice frontend engineering and agentic AI
workflows together.

## Routes

| Route | Page |
| --- | --- |
| `/` | Home: the problem, the three-stage loop, proof, and pricing teaser |
| `/features` | The loop in detail: plan, protect, review, and where it fits |
| `/pricing` | Free, Pro, and Team plans, a real billing toggle, comparison table, FAQ |
| `/about` | Mission, principles, a short timeline, the team, and how we work |

`/sitemap.xml` and `/robots.txt` are generated from `app/sitemap.ts` and
`app/robots.ts`. Unknown routes render a branded 404; runtime failures render a
boundary that retries or links home.

## Stack

- Next.js 16 (App Router) with `typedRoutes`, `cacheComponents`, and
  `partialPrefetching`
- React 19 and TypeScript 5 in strict mode
- Tailwind CSS 4 with design tokens in `app/globals.css`
- `next/font` for Geist Sans (UI) and Newsreader (display)
- Lucide React for the few interface icons

There is no backend, auth, checkout, or analytics. Pricing CTAs are `mailto:`
links, and every price and limit comes from `lib/pricing.ts`.

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript without emitting |

## Structure

```text
app/                 Routes, layout, metadata routes, 404 and error states
components/site/     Header, footer, mobile nav, skip link, wordmark
components/ui/       Button, container, section, heading, eyebrow, surface
components/marketing/ Page sections; one folder per page plus shared bands
lib/                 Site metadata, page metadata helper, pricing data, cn
docs/                Brief, architecture, implementation plan
```

Client components are limited to the mobile navigation, the pricing billing
toggle, and the error boundary React requires. Everything else renders on the
server.

## Docs

- [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md) — audience, voice, page
  requirements, and the patterns this site deliberately rejects
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — stack decisions, client
  boundaries, design system, accessibility rules
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) — phases, tasks,
  and approval gates
- [`AGENTS.md`](AGENTS.md) — working rules for this repository

## Scope

FocusFlow is fiction. The `.example` domain, the prices, the staff, and the
customer quote are placeholders, and the UI does not pretend otherwise: there
are no fake countdowns, hidden fees, testimonials from invented logos, or dead
links to a product that does not exist.
