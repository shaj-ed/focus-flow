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
boundary that retries or links home. All routes are pre-rendered at build time
by Next.js static export (`output: "export"`).

## Stack

- Next.js 16 (App Router) with `typedRoutes` and static export
  (`output: "export"`)
- React 19 and TypeScript 5 in strict mode
- Node.js 24 LTS pinned in `.nvmrc` (`engines.node >=24.0.0`)
- Tailwind CSS 4 with design tokens in `app/globals.css`
- `next/font` for Geist Sans (UI) and Newsreader (display)
- Lucide React for the few interface icons

There is no backend, auth, checkout, or analytics. Pricing CTAs are `mailto:`
links, and every price and limit comes from `lib/pricing.ts`. Production has no
Node.js server: `next build` writes static files to `out/`, which a static host
serves.

## Getting started

Use Node.js 24 (see `.nvmrc`; for example `nvm use` or `fnm use`), then:

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. Use `npm install` instead of `npm ci` only when
you are intentionally changing dependencies and the lockfile.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server with hot reload (`next dev`) |
| `npm run build` | Production static export to `out/` (`next build`) |
| `npm run lint` | Run ESLint (`eslint`) |
| `npm run typecheck` | Generate Next.js route types, then run TypeScript with no emit (`next typegen && tsc --noEmit`) |

### Preview the static export

`npm run build` produces the production site in `out/`. There is no `npm run
start` script, and `next start` is unsupported with static export. Preview the
export with any static file server, for example:

```bash
npm run build
npx serve out
```

Production is deployed to GitHub Pages by GitHub Actions. Local builds without
`NEXT_PUBLIC_BASE_PATH` keep root-relative URLs; the workflow sets that variable
to `/<repo>` for project Pages sites so assets and links resolve under
`https://<owner>.github.io/<repo>/`. The [CI/CD runbook](docs/CI_CD.md) covers
Pages setup, base-path behavior, verification, and rollback.

## CI/CD

GitHub Actions runs lint, route-aware type checking, and a production static
build for every pull request targeting `main` and every push to `main`.
Pull-request runs never upload a deployable artifact. A successful non-PR run
from `main` uploads the verified `out/` directory as the `github-pages`
artifact, then the `deploy` job publishes it with the official GitHub Pages
actions to the `github-pages` environment. The workflow can also be dispatched
manually from `main`.

- Workflow: `.github/workflows/ci-cd.yml`
- One-time repository setup: **Settings → Pages → Build and deployment → Source
  → GitHub Actions**
- Base-path, deployment, rollback, and troubleshooting details:
  [`docs/CI_CD.md`](docs/CI_CD.md)

No deployment secrets or variables are required; GitHub Pages hosts the static
export under the repository's Pages URL.

## Structure

```text
.github/             CI/CD workflow
app/                 Routes, layout, metadata routes, 404 and error states
components/site/     Header, footer, mobile nav, skip link, wordmark
components/ui/       Button, container, section, heading, eyebrow, surface
components/marketing/ Page sections; one folder per page plus shared bands
lib/                 Site metadata, page metadata helper, pricing data, cn
docs/                Brief, architecture, CI/CD runbook, implementation plan
```

Client components are limited to the mobile navigation, the pricing billing
toggle, and the error boundary React requires. Everything else renders as a
Server Component at build time.

## Docs

- [`docs/CI_CD.md`](docs/CI_CD.md) — GitHub Actions CI/CD, GitHub Pages setup,
  base-path behavior, deployment, rollback, and troubleshooting
- [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md) — audience, voice, page
  requirements, and the patterns this site deliberately rejects
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — stack decisions, client
  boundaries, static export, design system, accessibility rules
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) — phases, tasks,
  and approval gates
- [`AGENTS.md`](AGENTS.md) — working rules for this repository

## Scope

FocusFlow is fiction. The `.example` domain, the prices, the staff, and the
customer quote are placeholders, and the UI does not pretend otherwise: there
are no fake countdowns, hidden fees, testimonials from invented logos, or dead
links to a product that does not exist.
