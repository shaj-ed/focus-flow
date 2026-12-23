# Proposal

## Why

FocusFlow has lint, type-check, and build scripts, but no automation verifies them on pull requests and no repeatable path promotes a verified build to production. Adding a GitHub Actions pipeline gives every change the same checks, builds the production artifact once, and deploys it only after CI passes, without introducing Vercel or another managed deployment platform.

## What Changes

- Add a pull-request CI workflow that installs from `package-lock.json`, generates Next.js route types, and runs lint, type-check, and a production build with read-only permissions.
- Add a `master`-branch pipeline that runs the same verification, produces one static-export artifact identified by commit SHA, and exposes it to a separate deployment job only after CI succeeds.
- Add a production deployment workflow using a protected `production` GitHub environment and a self-managed static host as the reference target: release directories, atomic switch, HTTP smoke check, and automatic rollback on failure. A manual dispatch path can roll back to a recorded release.
- Configure the Next.js build for static export by enabling `output: "export"` and removing `cacheComponents` and `partialPrefetching`, which Next.js does not support with static export. Add `export const dynamic = "force-static"` to the generated `robots.ts` and `sitemap.ts` metadata routes, which Next.js requires for metadata route handlers under static export. No page content, routes, client interactions, or data change.
- Remove the `next start` script, which Next.js rejects when `output: "export"` is set, and document previewing `out/` with any static file server.
- Pin the Node.js version, document required repository variables and secrets, and document rollout, rollback, and first-time host setup.
- **BREAKING**: production serving moves from a Node.js runtime for Next.js to static files; any future feature needing a Next.js server would require revisiting the deployment mode.

## Capabilities

### New Capabilities

- `continuous-integration`: automated pull-request and `master`-branch verification, type generation, static build, and single-artifact handoff.
- `continuous-deployment`: gated production rollout of the verified static artifact, atomic release switching, smoke verification, rollback, and credential boundaries.

### Modified Capabilities

None. No existing OpenSpec capabilities are defined.

## Impact

- Build and repository configuration: `next.config.ts`, `package.json` (`engines`, self-contained `typecheck`, removal of `start`), new `.nvmrc`, new `.github/workflows/ci-cd.yml`, new `.github/actions/rollout/`, and documentation under `docs/` and `README.md`.
- Static-export build directives only: `app/robots.ts` and `app/sitemap.ts` add `export const dynamic = "force-static"` as required by Next.js when `output: "export"` is set; their output, routes, and data are unchanged. No other application code (`app/`, `components/`, `lib/`), dependencies, or runtime data are changed.
- External configuration: a self-managed static host and reverse proxy, GitHub `production` environment protection, repository variables for non-secret host details, and secrets for SSH credentials and host-key verification.
- No secrets or generated build output are committed.

## Assumptions

- The reference deployment target is an existing self-managed Linux host running Nginx (or equivalent static server) and reachable over SSH. The exact host is not assumed; host, user, path, and SSH material are supplied at deployment time.
- A custom domain and TLS termination already exist or are configured outside this change; the repository's `https://focusflow.example` URL remains placeholder metadata.
- Production deploys originate from `master`, matching the repository's current default branch; no staging environment is added in this change.
- If preserving Cache Components and Partial Prefetching is more important than removing the Node.js runtime, the Node standalone-server alternative documented in `design.md` should be chosen instead before implementation.
