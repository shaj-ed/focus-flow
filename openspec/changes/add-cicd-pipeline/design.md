# Design

## Context

See [proposal.md](./proposal.md) for motivation and scope.

### Repository state

- **Framework:** Next.js `16.5.0` App Router, React `19.3.1`, TypeScript `5` with `strict: true`, Tailwind CSS `4.3.3` through `@tailwindcss/turbopack`, Lucide React icons.
- **Rendering:** `next.config.ts` uses static export (`output: "export"`), `typedRoutes`, `basePath` from `NEXT_PUBLIC_BASE_PATH`, and `trailingSlash: true`. `cacheComponents` and `partialPrefetching` are disabled because Next.js does not support them with static export.
- **Application shape:** Four static marketing routes (`/`, `/features`, `/pricing`, `/about`), generated `robots.txt` and `sitemap.xml`, a static not-found page, and an `error.tsx` client error boundary. The only client components are `MobileNav`, `BillingToggle`, and `app/error.tsx`. There are no remote fetches, Route Handlers, Server Actions, dynamic route segments, `cookies()`/`headers()`/`searchParams`, `next/image` usage, or environment-dependent data. Fonts are loaded at build time through `next/font/google`.
- **Node.js and scripts:** `.nvmrc` pins Node `24`, `package.json` declares `engines.node: ">=24.0.0"`, and scripts are `dev`, `build`, `lint`, and `typecheck` (`next typegen && tsc --noEmit`). `start` is removed because `next start` is unsupported with static export.
- **Static-export constraints from installed Next.js docs:** Metadata route handlers (`app/robots.ts`, `app/sitemap.ts`) must export `dynamic = "force-static"` under `output: "export"`. `trailingSlash: true` emits `<route>/index.html` so GitHub Pages serves directory-index routes. `basePath` prefixes Next.js links and assets but must be configured at build time. `public/.nojekyll` is copied into `out/` and prevents underscore-prefixed paths from being hidden by Jekyll-style processing.
- **Git and hosting:** The repository is `shaj-ed/focus-flow` on GitHub with default branch `main`. GitHub Pages is enabled with `build_type: workflow`; CI/CD run #3 on `ebc81fb` deployed successfully, and the site is live at `https://shaj-ed.github.io/focus-flow/`. A short-lived branch-based Pages setting produced a failed Jekyll run before the workflow source took over; the docs avoid Liquid delimiters so Markdown remains safe under Jekyll as well.

### Constraints

- Do not change application behavior, routes, content, or component code for this change.
- Add no runtime dependencies and no third-party GitHub Actions.
- Keep deployment credentials out of repository files and pull-request jobs; GitHub Pages requires no long-lived deployment secret.
- Do not commit build output or `.next`.

## Goals / Non-Goals

**Goals**

- Run lint, route-aware type checking, and a production static build on every pull request targeting `main`.
- Build the static production artifact with the correct GitHub Pages base path and verify its files before upload.
- Upload the verified `out/` directory as the GitHub Pages artifact and deploy it from a separate least-privilege job.
- Keep pull-request runs unable to upload or deploy, and serialize Pages deployments.
- Document GitHub Pages enablement, base-path behavior, rollback by revert/manual dispatch, and verification.

**Non-Goals**

- Enabling GitHub Pages or changing repository settings automatically.
- Custom domains, TLS certificates, CDN configuration, or custom response headers.
- Self-managed hosts, SSH, Nginx, release directories, or on-host rollback tooling.
- Staging, preview, or per-PR deployment environments.
- Browser/E2E tests, accessibility audits, performance budgets, or a test framework; none exists in the repository and adding one is a separate decision.
- Changing placeholder production metadata (`https://focusflow.example`) to a real domain.
- Supply-chain scanning, Dependabot configuration, or automated dependency updates.

## Decisions

### 1. Deployment target: GitHub Pages static export

**Decision:** Keep `output: "export"`, add `basePath` from `NEXT_PUBLIC_BASE_PATH`, enable `trailingSlash: true`, and add `public/.nojekyll`. Deploy with the official GitHub Pages actions instead of a self-managed server.

**Rationale:** Every page is static content with no request-time dependencies. GitHub Pages hosts the static export with no separate host, credentials, or server maintenance, and the official actions handle artifact upload and deployment through GitHub OIDC.

**Trade-offs and alternatives**

| Option | What is deployed | Strengths | Costs | Fit |
| --- | --- | --- | --- | --- |
| **A. Static export to GitHub Pages (chosen)** | `out/` uploaded as the `github-pages` artifact and deployed by `actions/deploy-pages` | No runtime server, no deployment secrets, official pinned actions, enough for this static site | Project-site `basePath` and `trailingSlash` required; no custom response headers; Pages must be enabled manually; server-only Next.js features unavailable | Best fit for this repository and request |
| **B. Self-managed Node.js server (`next start`)** | Built app and Node runtime | Preserves Cache Components/PPR and server features | Always-on process/container, supervision, patching, host and credential management | Not needed; no server features are planned |
| **C. Self-managed Nginx static host** | `out/` synchronized over SSH | Full control over headers, caching, and release retention | Host provisioning, SSH keys, Nginx/TLS operations, custom rollout/rollback implementation | More operational overhead than this project needs |
| **D. Object storage + CDN (S3/CloudFront, etc.)** | `out/` in a bucket behind a CDN | Global edge caching and custom headers | Cloud credentials/OIDC, bucket/CDN/IAM setup, cache invalidation | Viable later without changing the build artifact |

### 2. Toolchain and scripts

- **npm + lockfile:** CI uses `npm ci` against `package-lock.json`; no package manager migration or new dependencies.
- **Node.js 24 LTS:** `.nvmrc` contains `24` and `package.json` declares `engines.node: ">=24.0.0"`; `actions/setup-node` reads `.nvmrc` and enables npm caching. Developers use Node 24 to match CI.
- **Self-contained type check:** `typecheck` runs `next typegen && tsc --noEmit` so both local and CI runs work from a checkout without `.next`.
- **Remove `start`:** With `output: "export"`, Next.js rejects `next start`. Remove the script rather than keep a broken command; README documents previewing `out/` with a local static file server.
- **Static export configuration:** `next.config.ts` reads `NEXT_PUBLIC_BASE_PATH` for GitHub Pages project sites and sets `trailingSlash: true`. `app/robots.ts` and `app/sitemap.ts` export `dynamic = "force-static"`. `public/.nojekyll` is included in the export.

### 3. Workflow topology: one CI/CD workflow with official Pages actions

Create `.github/workflows/ci-cd.yml` triggering on:

- `pull_request` targeting `main`
- `push` to `main`
- `workflow_dispatch` (manual redeploy from `main`)

**Jobs and conditions**

| Job | Runs when | Purpose |
| --- | --- | --- |
| `verify` | All triggers | Checkout, setup Node, compute Pages base path, `npm ci`, lint, typecheck (with typegen), production build with base path, static-output checks. On non-PR runs from `main`, upload `out/` with `actions/upload-pages-artifact` |
| `deploy` | `needs: verify`, event is not `pull_request`, and ref is `refs/heads/main` | Deploy the uploaded artifact with `actions/deploy-pages` in the `github-pages` environment; no checkout, install, or build |

**Why one workflow:** The artifact upload, verification, and deployment share one run, so deployment consumes the artifact produced from the same commit and run without cross-run artifact permissions. Pull-request runs never reach the upload step.

**Why official Pages actions:** `actions/upload-pages-artifact` packages the static directory as the Pages artifact and `actions/deploy-pages` handles the GitHub Pages deployment API and OIDC token. Both are official, pinned to full commit SHAs, and avoid custom deployment code or third-party actions.

### 4. CI checks, permissions, concurrency, and caching

- **Verify job steps (in order):** `actions/checkout` (`persist-credentials: false`), `actions/setup-node` (`node-version-file: .nvmrc`, `cache: npm`), compute base path (`base_path` empty for `<owner>/<owner>.github.io`, otherwise `/<repo>`), `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build` with `NEXT_PUBLIC_BASE_PATH`, then validate `out/` contains `index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll`, `features/index.html`, `pricing/index.html`, `about/index.html`, `_next/static/`, page markers, and the base-path asset prefix when non-empty.
- **Artifact upload:** `actions/upload-pages-artifact` runs only when `github.event_name != 'pull_request' && github.ref == 'refs/heads/main'`, with `path: out` and `include-hidden-files: true` so `.nojekyll` is included. Pull-request runs produce no deployable artifact.
- **Build once:** The deploy job runs `actions/deploy-pages` only; it never checks out the repository, installs dependencies, or builds the site.
- **Permissions:** Top-level `permissions: contents: read`; `verify` keeps only `contents: read`; `deploy` declares `pages: write` and `id-token: write` for GitHub Pages OIDC and deployment. No `pull_request_target`, no repository secrets, and no third-party actions.
- **Concurrency:** Workflow-level group cancels superseded PR runs (`cancel-in-progress` true only for `pull_request`). Non-PR runs receive unique groups so new pushes do not cancel running verification or deployment. `deploy` adds job-level `concurrency.group: github-pages` with `cancel-in-progress: false` so only one Pages deployment runs at a time; GitHub keeps the newest pending run when several queue.
- **Timeouts:** `verify` and `deploy` each have a 10-minute timeout.
- **Caching:** Only the npm cache from `actions/setup-node` (keyed on `package-lock.json`). No `.next/cache` cache is configured.
- **Pinning:** Pin `actions/checkout`, `actions/setup-node`, `actions/upload-pages-artifact`, and `actions/deploy-pages` to full commit SHAs with version comments.
- **No test step:** No test script exists; build and static-output validation are the automated correctness gate.

### 5. GitHub Pages base path and serving

- **Base path:** GitHub project Pages live at `https://<owner>.github.io/<repo>/`, so the workflow computes `/focus-flow` for `shaj-ed/focus-flow` and passes it as `NEXT_PUBLIC_BASE_PATH`. Next.js prefixes links and assets with the base path. User/org sites named `<owner>.github.io` receive an empty base path.
- **Trailing slash:** `trailingSlash: true` exports `features/index.html`, `pricing/index.html`, and `about/index.html`; GitHub Pages serves these at `/focus-flow/features/`, `/focus-flow/pricing/`, and `/focus-flow/about/`. Next.js links emit the trailing-slash form.
- **404 and hidden files:** `out/404.html` provides the branded not-found page; `out/.nojekyll` is included via `include-hidden-files: true`.
- **Page settings:** A repository administrator must set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** before the deployment job can publish. This is documented in `docs/CI_CD.md` and is not automated by the workflow.
- **No custom headers:** GitHub Pages controls caching and headers. The workflow does not assert custom cache headers or custom domains.
- **Placeholder metadata:** `lib/site.ts` keeps `https://focusflow.example` for canonical, Open Graph, sitemap, and robots metadata as intentional fictional content; live checks target the GitHub Pages URL instead.

### 6. Security model

- No long-lived hosting credentials, repository secrets, or SSH material exist for deployment.
- PR workflows are untrusted: `contents: read`, no environment, no deployment permissions, and no artifact upload.
- Deployment runs only from `main` push or manual dispatch on `main`; both the job condition and the `github-pages` environment restrict publication.
- Only the `deploy` job receives `pages: write` and `id-token: write`; the token is scoped to that job and short-lived.
- Official actions are pinned to full commit SHAs to reduce supply-chain risk.
- All generated artifact files come from the verified build; deployment installs and executes no repository build scripts.

### 7. Rollback and recovery

- **Failed build/verification:** `verify` fails, uploads no artifact, and `deploy` does not run; the current Pages deployment stays live.
- **Failed deployment:** The job fails and GitHub Pages keeps the previous successful deployment active.
- **Post-release defect:** Revert the offending commit on `main` and push. The normal workflow verifies and deploys the reverted content. Alternatively, manually dispatch the workflow from `main` to redeploy the current commit.
- **Manual redeploy:** `workflow_dispatch` from `main` re-runs verification, uploads a new Pages artifact, and deploys it. Dispatching from another branch skips upload and deploy.
- **No custom rollback workflow or retention:** GitHub Pages deployment history replaces on-host metadata and release retention; there is no `rollback_to` input or artifact archive.

## Risks / Trade-offs

- **GitHub Pages source not enabled** → `deploy` cannot publish; documented one-time Settings step and troubleshooting in `docs/CI_CD.md`.
- **Base path or trailing-slash configuration drifts** → Links/assets 404 under the repository subpath; CI verifies `features/index.html`, `pricing/index.html`, `about/index.html`, and the base-path asset prefix on every build, and docs explain `NEXT_PUBLIC_BASE_PATH`.
- **Custom domain later changes URL shape** → Current base-path computation assumes a `github.io` subpath; adopting a custom domain requires revisiting base-path configuration and is explicitly out of scope.
- **No custom response headers** → GitHub Pages caching cannot be tuned in the workflow; acceptable for a small static marketing site.
- **Placeholder metadata uses `focusflow.example`** → Documented intentional fiction; live pages and sitemap paths are still served under GitHub Pages, with SEO metadata cleanup a separate content decision.
- **Future Next.js server features become unavailable** → Documented static-export limitation; a server deployment would require a new design change.
- **Google Fonts download at build time can fail on network hiccups** → CI fails visibly rather than publishing a broken artifact; rerunning is safe; self-hosting fonts is a separate change.
- **Newest `main` commit waits behind an in-progress deployment** → Intended single-writer Pages concurrency; only the newest pending run is retained.
- **Workflow permissions or action pins drift** → Review workflow diffs; keep permissions scoped and update action SHAs only after reviewing upstream releases.

## Migration Plan

1. Configure static export and GitHub Pages support: `.nvmrc`, `package.json` `engines` and self-contained `typecheck`, remove `start`, update `next.config.ts` (`output`, `basePath`, `trailingSlash`), add `public/.nojekyll`, and add `dynamic = "force-static"` to `app/robots.ts` and `app/sitemap.ts`.
2. Implement `.github/workflows/ci-cd.yml` with `verify`, Pages artifact upload, and `deploy` using official pinned actions.
3. Update `docs/CI_CD.md`, `README.md`, and `docs/ARCHITECTURE.md` for GitHub Pages, base paths, recovery, and setup.
4. Verify locally under Node 24: `npm ci`, `npm run lint`, `npm run typecheck`, and `npm run build` with `NEXT_PUBLIC_BASE_PATH=/focus-flow`; inspect `out/` and base-path links/assets.
5. Commit and push the workflow to `main`; in GitHub, enable **Settings → Pages → Source → GitHub Actions** if needed, then run or re-run the workflow from `main`.
6. Confirm both jobs succeed and verify the deployed GitHub Pages URL, all four routes, `robots.txt`, `sitemap.xml`, and the branded 404 page. Rehearse recovery with a harmless revert or manual dispatch.

## Open Questions

None blocking. GitHub Pages is enabled with **Source → GitHub Actions**, and the live deployment, routes, metadata files, and branded 404 have been verified. Custom domains, custom headers, and a rollback rehearsal remain outside the local implementation.
