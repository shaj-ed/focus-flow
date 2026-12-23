# Design

## Context

See [proposal.md](./proposal.md) for motivation and scope.

### Current repository state (verified on 2026-12-24)

- **Framework:** Next.js `16.5.0` App Router, React `19.3.1`, TypeScript `5` with `strict: true`, Tailwind CSS `4.3.3` through `@tailwindcss/turbopack`, Lucide React icons.
- **Rendering:** `next.config.ts` enables `cacheComponents`, `partialPrefetching`, `typedRoutes`, and `experimental.agentFeedback`. The existing production manifest classifies all four marketing pages as `PARTIALLY_STATIC` (PPR) and `favicon.ico`, `robots.txt`, and `sitemap.xml` as `STATIC`.
- **Application shape:** Four static marketing routes (`/`, `/features`, `/pricing`, `/about`), a generated `robots.txt` and `sitemap.xml`, a static not-found page, and an `error.tsx` client error boundary. The only client components are `MobileNav`, `BillingToggle`, and `app/error.tsx`. There are no remote fetches, Route Handlers, Server Actions, dynamic route segments, `cookies()`/`headers()`/`searchParams`, `next/image` usage, or environment-dependent data. Fonts are loaded at build time through `next/font/google`.
- **Node.js and package manager:** `package.json` has no `engines` field. Next.js `16.5.0` declares `node >=20.9.0`. The current machine runs Node `v22.19.0` and npm `10.9.3`; `package-lock.json` is lockfile version 3 and there is no `packageManager` field.
- **Scripts:** `dev` (`next dev`), `build` (`next build`), `start` (`next start`), `lint` (`eslint`), `typecheck` (`tsc --noEmit`). `tsconfig.json` includes `.next/types/**/*.ts` and `.next/dev/types/**/*.ts`, and uses generated `LayoutProps<"/">` helpers. Next.js documentation requires `next typegen` before `tsc --noEmit` on a clean checkout, so the current `typecheck` script alone is not CI-safe.
- **Git and automation:** Current branch is `master` (20 commits, clean working tree) with **no remote configured**. There is no `.github/` directory, `vercel.json`, Dockerfile, or other deployment configuration. No CI/CD or deployment documentation exists; existing docs describe application architecture only.
- **Static-export constraints from installed Next.js docs:** `output: "export"` generates `out/`; `cacheComponents` and `partialPrefetching` are explicitly listed as unsupported with static exports and must be disabled. Cache Components requires the Node.js runtime. Client Components, App Router metadata routes, typed routes, and a client error boundary remain usable in a static export. Metadata route handlers (`app/robots.ts`, `app/sitemap.ts`) must export `dynamic = "force-static"` under `output: "export"`; without it the build fails collecting route data. Next.js `headers`, `redirects`, `rewrites`, Proxy, ISR, and request-time APIs are not.

### Repository constraints

- Do not change application behavior, routes, content, or component code for this change.
- Add no runtime dependencies and no third-party GitHub Actions.
- Do not assume a hosting provider; all host details must come from deployment environment configuration.
- Do not commit or push in this change.

## Goals / Non-Goals

**Goals**

- Run lint, route-aware type checking, and a production build on every pull request targeting `master`.
- Build the static production artifact once per `master` commit, verify it, and promote that exact artifact.
- Gate production rollout behind GitHub environment approval, a single-writer deployment lock, pinned SSH host identity, an atomic release switch, and HTTP smoke checks.
- Provide automatic rollback on failed smoke verification and an audited manual rollback path.
- Keep deployment credentials out of CI/PR jobs and out of repository files.

**Non-Goals**

- Provisioning or hardening the production host, DNS, TLS certificates, or Nginx installation (documented prerequisites only).
- Staging, preview, or per-PR deployment environments.
- Browser/E2E tests, accessibility audits, performance budgets, or a test framework; none exists in the repository and adding one is a separate decision.
- Changing placeholder production metadata (`https://focusflow.example`) to a real domain.
- Multi-region, multi-instance, blue/green, or canary rollout.
- Supply-chain scanning, Dependabot configuration, or automated dependency updates.
- Pushing the repository to GitHub or configuring GitHub repository settings automatically.

## Decisions

### 1. Deployment mode: static export (recommended) over a self-managed Node.js server

**Decision:** Switch the Next.js build to `output: "export"` and remove `cacheComponents` and `partialPrefetching` from `next.config.ts`. Keep `typedRoutes` and all existing routes and UI behavior. Add `export const dynamic = "force-static"` to `app/robots.ts` and `app/sitemap.ts`, which Next.js requires for metadata route handlers under static export. Leave `trailingSlash` unset so URLs and canonical metadata do not change.

**Rationale:** Every page is static content with no request-time dependencies, and the only server-side work is build-time rendering. Static export removes Node.js from production, shrinks the artifact, and makes rollout an atomic file switch. The two removed flags are documented as incompatible with static export.

**Trade-offs and alternatives**

| Option | What is deployed | Strengths | Costs | Fit |
| --- | --- | --- | --- | --- |
| **A. Static export to a self-managed static server (chosen)** | `out/` served by Nginx | No runtime server; smallest attack surface; simple atomic release/rollback; CDN-friendly; no new dependencies; matches current content | Must disable `cacheComponents`/`partialPrefetching`; loses Next server features; Nginx must handle `$uri.html` and `404.html`; future dynamic features require migration | Best fit for a static marketing site |
| **B. Self-managed Node.js server (`next start`) or standalone container** | Built app + Node runtime, optionally an image in GHCR | Preserves Cache Components/PPR and full Next.js feature set; no config removal; supports streaming and future server features | Always-on Node process/container; needs process supervision, memory/security patching, runtime health checks, graceful shutdown; multi-instance needs shared cache/`deploymentId`/encryption keys; larger artifact | Better only if server features are planned soon |
| **C. Static export to object storage + CDN (S3/CloudFront, etc.)** | `out/` uploaded to a bucket with CDN | No server operations; global edge caching; same CI artifact | Cloud credentials/OIDC, bucket/CDN/IAM setup, HTML cache invalidation, less direct control; introduces a managed platform | Viable later without changing the build artifact |
| **D. GitHub Pages** | `out/` published by a GitHub action | No separate host | Project-site `basePath`, custom domain/TLS setup, no custom response headers, platform-specific workflow; counts as managed hosting | Not the reference target |

Option B remains the fallback if preserving Cache Components is a hard requirement; that would require revising the proposal/specs before implementation.

### 2. Toolchain and scripts

- **npm + lockfile:** CI uses `npm ci` against `package-lock.json`; no package manager migration or new dependencies.
- **Node.js 24 LTS:** Add `.nvmrc` with `24` and `package.json` `engines.node: ">=24.0.0"`; `actions/setup-node` reads `.nvmrc` and enables npm caching. The current local Node `22.19.0` is supported by Next.js but is older than the pinned CI runtime; developers should switch via `.nvmrc`. (If the team prefers matching the existing local version, pin Node 22 LTS instead before implementation; it does not change the architecture.)
- **Self-contained type check:** Change `typecheck` to `next typegen && tsc --noEmit` so both local and CI runs work from a checkout without `.next`. This is build tooling only and does not alter application code.
- **Remove `start`:** With `output: "export"`, Next.js throws that `next start` is unsupported. Remove the `start` script rather than keep a broken command; README documents previewing `out/` with any static file server (for example `npx serve out`). No server package is added to dependencies.
- **No extra scripts/dependencies:** `lint` and `build` stay as they are; static export does not require a new package.

### 3. Workflow topology: one CI/CD workflow plus a shared local rollout action

Create:

- `.github/workflows/ci-cd.yml` — triggers on `pull_request` targeting `master`, `push` to `master`, and `workflow_dispatch` with a required `rollback_to` full-SHA input.
- `.github/actions/rollout/action.yml` — a local composite action containing the shared SSH, release activation, smoke verification, and rollback steps used by both the deploy and rollback jobs. No third-party action is introduced.

**Jobs and conditions**

| Job | Runs when | Purpose |
| --- | --- | --- |
| `verify` | All events except `workflow_dispatch` | Checkout, setup Node, `npm ci`, lint, typecheck (with typegen), production build. On `push` to `master`, upload `out/` as artifact `static-site-<full-sha>` with `if-no-files-found: error` and 7-day retention. |
| `deploy` | `push` to `master`, after `verify` succeeds | Download the same-run artifact, call rollout action in `deploy` mode, write workflow summary. |
| `rollback` | `workflow_dispatch`, after input validation | Call rollout action in `rollback` mode for an existing release; no install or build. |

**Why one workflow instead of `workflow_run`:** A separate deploy workflow triggered by `workflow_run` runs in the context of the default branch with secrets and must defend against PR-originated runs; it also needs cross-run artifact access. Keeping `verify`, artifact upload, and deployment in one workflow keeps the artifact in the same run, makes the provenance condition (`event_name == 'push' && ref == 'refs/heads/master'`) explicit, and avoids granting `actions: read` for cross-run downloads. Rollback is a separate job because it must work without a fresh build.

**Why a local composite action:** Deploy and rollback share security-sensitive SSH setup, symlink switching, smoke verification, and metadata recording. Keeping that logic in one local action avoids two diverging copies; it adds no external dependency.

### 4. CI checks, permissions, concurrency, and caching

- **Verify job steps (in order):** `actions/checkout` (with `persist-credentials: false`), `actions/setup-node` (`node-version-file: .nvmrc`, `cache: npm`), `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build`, validate `out/` contains `index.html`, `features.html`, `pricing.html`, `about.html`, `404.html`, `robots.txt`, `sitemap.xml`, and `_next/static/`, then (on `master` push only) `actions/upload-artifact`.
- **Build once:** Deployment downloads the uploaded artifact with `actions/download-artifact` using the current run; it never runs `npm ci` or `next build`. PR builds validate but never upload a deployable artifact. To keep "same-run artifact only", do not add `run-id` downloads from other runs.
- **Permissions:** Top-level `permissions: contents: read`; no `write` permissions anywhere; no `pull_request_target`. Jobs needing secrets are the environment-gated `deploy`/`rollback` jobs only.
- **Concurrency:** Workflow-level group cancels superseded PR runs (`cancel-in-progress` true only for `pull_request`). The `deploy` and `rollback` jobs share a job-level `production-deploy` concurrency group with `cancel-in-progress: false`, so a newer deployment queues rather than interrupting activation or rollback. Non-PR workflow runs use unique groups so job-level locking is the single production serialization point.
- **Timeouts:** `verify` 10 minutes; `deploy` and `rollback` 15 minutes.
- **Caching:** Only the npm cache from `actions/setup-node` (keyed on `package-lock.json`). Do not cache `.next/cache` initially: builds are small, Turbopack caches can be large, and cache invalidation adds risk for little benefit. Measure before adding.
- **Pinning:** Pin `actions/checkout`, `actions/setup-node`, `actions/upload-artifact`, and `actions/download-artifact` to full commit SHAs with a version comment, using their current stable major versions verified at implementation time. Dependabot/Action version automation is out of scope.
- **No test step:** No test script exists and the constraints prohibit adding a framework; build/static-output validation is the automated correctness gate.

### 5. Production delivery: SSH to a self-managed static server

**Host layout (defaults, all host/path values external):**

```text
$DEPLOY_PATH/
  releases/
    <full-commit-sha>/      # immutable static files from out/
  current -> releases/<sha> # symlink switched atomically
  metadata/
    <full-commit-sha>.json  # commit, run, actor, timestamp, previous release, outcome
  history.log
```

**Rollout sequence (`deploy` mode)**

1. Download artifact into a runner workspace directory and require expected static files before connecting.
2. Configure SSH from environment secrets: private key written with owner-only permissions; pinned known-hosts file; `StrictHostKeyChecking=yes`, `UserKnownHostsFile=...`, `IdentitiesOnly=yes`, `BatchMode=yes`; host/user/port from environment variables.
3. Read the current active release SHA from `current` (if any); validate all SHA values as 40 lowercase hex characters.
4. Create a new `releases/<sha>` directory and transfer the artifact over SSH/rsync. If upload fails, remove only the partial new directory; the live `current` symlink is untouched.
5. Activate atomically from the release root on the same filesystem: create a temporary symlink and `mv -Tf` it onto `current`.
6. Run HTTP smoke checks from the runner against `PRODUCTION_URL`:
   - home page (`/`) and a non-home route (`/pricing`) must return HTTP 200 with `text/html` and expected page markers from the build;
   - use bounded connect/total timeouts and a small retry budget (for example 3 attempts with short delay) to absorb transient reload/propagation timing.
7. On success, record metadata on the host outside the web root, append history, prune releases beyond the retention limit while always keeping the active and previous known-good releases, and write a `$GITHUB_STEP_SUMMARY` table with SHA, run ID, actor, result, and previous release.
8. On activation or smoke failure, switch `current` back to the previous release if one existed (and smoke it where possible), record the failed outcome, and exit non-zero. If no previous release existed, ensure no failed release is left active.

**Rollback (`rollback` mode):** Validate `inputs.rollback_to` as a 40-character lowercase SHA, require `releases/<sha>/index.html` to exist on the host, run the same atomic switch and smoke checks, then record metadata/history. Unknown or malformed SHAs fail before any symlink change. No build or artifact upload occurs.

**Nginx/server prerequisites (documented, not provisioned by this change):**

- Nginx `root` points to `$DEPLOY_PATH/current`; extensionless routes use `try_files $uri $uri.html $uri/ =404;` and `error_page 404 /404.html;` (the static export uses default trailing-slash behavior).
- Cache headers: `/_next/static/` immutable (`public, max-age=31536000, immutable`); HTML documents `no-cache` so smoke checks and users see the active release immediately.
- `DEPLOY_PATH` is owned by the dedicated deploy user/group; the deploy account can write releases and switch `current` but is not root, has no sudo, and cannot modify Nginx configuration; Nginx workers have read-only access.
- TLS is terminated at Nginx or upstream; `PRODUCTION_URL` is the external HTTPS origin used by smoke checks.
- Host provisioning, user creation, authorized_keys installation, Nginx configuration, and TLS are out-of-band steps covered by the runbook.

### 6. Required GitHub configuration

Configure these on the protected `production` environment (not repository-wide) so only environment-gated jobs can read them:

| Kind | Name | Purpose / notes |
| --- | --- | --- |
| Environment secret | `DEPLOY_SSH_PRIVATE_KEY` | Passphrase-less ed25519 key for the dedicated, non-root deploy user; only the public key is installed on the host. |
| Environment secret | `DEPLOY_KNOWN_HOSTS` | Pinned host-key line(s), generated and verified out of band (for example `ssh-keyscan -t ed25519 <host>` then fingerprint-checked). Never use live `ssh-keyscan` during deployment. |
| Environment variable | `DEPLOY_HOST` | Production host name or IP. |
| Environment variable | `DEPLOY_USER` | Dedicated deploy account. |
| Environment variable | `DEPLOY_PORT` | Optional; default `22`. |
| Environment variable | `DEPLOY_PATH` | Absolute release root on the host, e.g. `/var/www/focusflow`. |
| Environment variable | `PRODUCTION_URL` | External HTTPS origin used for smoke checks, no trailing slash. |
| Environment variable | `KEEP_RELEASES` | Optional integer retention count; default `5`. |

**Environment protection:** Require at least one reviewer (enable prevent-self-review where available), restrict deployment branches to `master`, and keep required reviewers on for both automatic deploys and rollbacks. Enable secret masking; do not add deployment secrets at repository or organization scope.

**Branch protection (documented GitHub setting):** Require pull requests and the CI verification check on `master`. Since no remote is configured and pushing is out of scope, these settings must be applied by the repository owner after the workflows are pushed.

### 7. Security model

- No long-lived cloud credentials and no third-party actions; GitHub OIDC is not needed for this target.
- PR workflows are untrusted: read-only `GITHUB_TOKEN`, no deployment environment, no secrets, no artifact upload on PRs.
- Deployment runs only from `master` push or an explicitly dispatched rollback on `master`; environment branch restriction is a second layer behind workflow conditions.
- Host identity is pinned with `StrictHostKeyChecking=yes`; a changed host key fails before any remote command.
- All SHA inputs are regex-validated; paths are constructed from validated SHAs and quoted; values are passed through environment variables rather than interpolated into shell scripts; never enable shell tracing (`set -x`) around credential handling.
- Rollout action receives SSH material only through environment variables from environment-scoped secrets, never through command-line arguments or committed files.
- Host permissions enforce least privilege; the deploy user cannot edit Nginx config, read unrelated application data, or escalate to root.
- Release retention protects the active and previous known-good releases so rollback remains possible.

### 8. Rollback and recovery strategy

- **Failed upload/activation:** live release untouched; workflow fails; rerun after fixing host/credentials.
- **Failed smoke check:** automatic restore of previous `current` target; workflow fails and summary records both SHAs.
- **Post-release defect found later:** manual `workflow_dispatch` rollback to the previous release SHA; smoke-verified without rebuilding.
- **Host loss:** rebuild host and perform a fresh deploy from a later `master` run; releases live on the single host only, which is an accepted single-host limitation.
- **Retention:** default last 5 successful releases, configurable; pruning never removes `current` or the immediately previous known-good release.

## Risks / Trade-offs

- **Removing Cache Components/Partial Prefetching changes the rendering model** → No user-visible change is expected because no route uses dynamic data, but static export must be verified for all routes, `404.html`, sitemap, robots, metadata, fonts, and the error boundary; if preserving those features matters, choose the Node server alternative before implementation.
- **Static server misconfiguration breaks extensionless routes or 404s** → Runbook includes exact Nginx `try_files`/`error_page` rules; smoke checks cover `/` and `/pricing`; manual check of `/features`, `/about`, and an unknown URL before first production approval.
- **Future Next.js server features become unavailable** → Documented limitation in proposal/design; moving to self-managed Node/standalone later reuses the same CI verification and artifact-promotion pattern, requiring a revised deployment design.
- **Google Fonts download at build time can fail on network hiccups** → CI build fails visibly rather than deploying a broken artifact; rerunning the workflow is safe; self-hosting fonts is a separate change.
- **Newest main commit can wait behind an in-progress deployment** → Intended single-writer behavior; workflow-level PR cancellation keeps PR feedback fast, while production deploys serialize via job-level concurrency.
- **Single self-managed host is a single point of failure** → Accepted for this small static site; artifact is portable to CDN/static hosting later; no HA claim.
- **SSH key leakage or loss** → Dedicated non-root key scoped to release root, stored only as a production environment secret, pinned host key, rotation procedure in runbook; rotate immediately if exposed.
- **Placeholder metadata (`https://focusflow.example`) remains in canonical/sitemap output** → Out of scope because application content/config must not change; real-domain metadata is a follow-up content change. Smoke checks use `PRODUCTION_URL`.
- **Local Node (`22.19.0`) differs from pinned CI Node 24** → `.nvmrc`/`engines` make the requirement explicit; if matching local is preferred, pin 22 LTS instead without changing the design.
- **No repository remote means workflows cannot run yet** → Workflows are added locally only; the owner pushes and configures environment/protection settings later.

## Migration Plan

1. Implement build/script/config changes (`.nvmrc`, `package.json` `engines` and self-contained `typecheck`, `next.config.ts` static export, `force-static` directives in the `robots.ts` and `sitemap.ts` metadata routes).
2. Implement workflow, local rollout action, and runbook documentation.
3. Verify locally: `npm ci` (or dependency install consistent with the pinned version), `npm run lint`, `npm run typecheck`, `npm run build`; inspect `out/` for all expected files; confirm no application code changed beyond the two metadata-route build directives.
4. Out of band on the production host: create deploy user, install public key, create release root, configure Nginx and TLS, confirm `current` path and permissions, capture pinned host key.
5. In GitHub after pushing: create `production` environment with reviewers/branch policy and variables/secrets; enable branch protection with the CI check on `master`.
6. First rollout: merge/push to `master`, wait for CI, approve production, confirm smoke success and summary metadata; manually verify all routes and 404.
7. Rollback rehearsal: deploy a harmless follow-up or use a recorded release SHA with manual rollback and confirm the active symlink and smoke checks.

## Open Questions

None blocking. The actual hostname, provider, SSH port, deployment path, and production URL are deployment-time values supplied through GitHub environment configuration and do not change the design, specs, or task breakdown.
