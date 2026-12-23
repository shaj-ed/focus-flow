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

Production serves `out/` from Nginx. The [CI/CD runbook](docs/CI_CD.md) covers
the host layout, clean-URL and caching rules, smoke checks, and rollback.

## CI/CD

GitHub Actions runs lint, route-aware type checking, and a production static
build for every pull request targeting `master` and every push to `master`.
A successful `master` run uploads the verified `out/` artifact as
`static-site-<commit-sha>`. The `deploy` job then waits for approval in the
protected `production` environment, downloads that exact same-run artifact,
and rolls it out over pinned SSH with atomic release switching, HTTP smoke
checks, and automatic rollback. Manual rollback is a `workflow_dispatch` of the
same workflow with a full commit SHA; it does not rebuild or download an
artifact.

- Workflow: `.github/workflows/ci-cd.yml`
- Shared rollout action: `.github/actions/rollout`
- Setup, required environment variables/secrets, Nginx configuration, key
  rotation, retention, and troubleshooting: [`docs/CI_CD.md`](docs/CI_CD.md)

No hosting provider is assumed; the production host, SSH account, domain, and
TLS are configured outside the repository.

## Structure

```text
.github/             CI/CD workflow and local rollout action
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

- [`docs/CI_CD.md`](docs/CI_CD.md) — GitHub Actions CI/CD, `production`
  environment setup, host layout, Nginx configuration, rollback, key rotation,
  and troubleshooting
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
