# FocusFlow — CI/CD Runbook

**Status:** Workflow implemented and verified for GitHub Pages; the site is live at `https://shaj-ed.github.io/focus-flow/`.

**Last updated:** 2026-12-24

**Related:** [README](../README.md) · [Architecture](./ARCHITECTURE.md) · [workflow](../.github/workflows/ci-cd.yml) · [Next.js config](../next.config.ts)

## 1. Overview

FocusFlow is a static marketing site. `npm run build` exports it with `output: "export"` to `out/`; production has no Node.js server. One GitHub Actions workflow, `.github/workflows/ci-cd.yml`, verifies every pull request targeting `main`, verifies and publishes every push to `main`, and deploys the verified site artifact to GitHub Pages through the official Pages actions.

Design choices:

- **Official actions only, pinned to full commit SHAs** with version comments.
- **GitHub Pages, not a custom server.** There is no SSH, Nginx, release directory, host provisioning, or deployment secret. GitHub Pages serves the artifact uploaded by `actions/upload-pages-artifact` through `actions/deploy-pages`.
- **GitHub Pages project-site paths.** For a repository named `<owner>/<repo>`, the site is served under `/<repo>/` (for example `https://shaj-ed.github.io/focus-flow/`). The workflow computes that base path and passes it to `next build`; `next.config.ts` reads `NEXT_PUBLIC_BASE_PATH`.
- **Directory-index URLs.** `next.config.ts` enables `trailingSlash: true` so the export writes `features/index.html`, `pricing/index.html`, and `about/index.html`. GitHub Pages serves those directly at the trailing-slash routes that `next/link` emits.
- **Read-only verification and scoped deployment token.** The workflow defaults to `permissions: contents: read`; only the `deploy` job receives `pages: write` and `id-token: write`. Pull-request runs receive neither, and there are no application secrets.
- **Static output checks before upload.** CI checks the exported files and page markers before uploading the Pages artifact. Deploy downloads no repository code, installs nothing, and runs no build.
- **Serialized Pages deployments.** The deploy job uses the `github-pages` concurrency group with `cancel-in-progress: false`, while a newer pending run can supersede an older pending run.

## 2. Repository files

| File | Responsibility |
| --- | --- |
| `.github/workflows/ci-cd.yml` | Triggers, `verify` and `deploy` jobs, base-path computation, Pages artifact upload, and Pages deployment |
| `next.config.ts` | `output: "export"`, `basePath` from `NEXT_PUBLIC_BASE_PATH`, `trailingSlash: true`, typed routes |
| `public/.nojekyll` | Exported to `out/.nojekyll` so underscore-prefixed paths such as `/_next/` are served directly by GitHub Pages |
| `.nvmrc` | `24` — Node.js version used by `actions/setup-node` and recommended for local development |
| `package.json` | `engines.node >=24.0.0`; scripts `dev`, `build`, `lint`, `typecheck` |
| `app/robots.ts`, `app/sitemap.ts` | Metadata routes with `export const dynamic = "force-static"` required by static export |
| `docs/CI_CD.md` | This runbook |

## 3. Triggers, permissions, and concurrency

| Trigger | Filter | Result |
| --- | --- | --- |
| `pull_request` | Base branch `main` | `verify` runs lint, typecheck, static build, and output checks. No artifact upload, no deployment, no deployment secrets. Superseded PR runs are canceled |
| `push` | Branch `main` | `verify` runs, uploads the Pages artifact, then `deploy` publishes it to GitHub Pages |
| `workflow_dispatch` | No branch input; select `main` when dispatching | Same `verify`, upload, and `deploy` flow as a `main` push. A dispatch from another branch runs `verify` but skips upload and deploy |

Workflow-level concurrency:

| Event | Group | Cancel in progress |
| --- | --- | --- |
| `pull_request` | `ci-pr-<number>` | `true` |
| `push` | `push-<run_id>` | `false` |
| `workflow_dispatch` | `workflow_dispatch-<run_id>` | `false` |

- PR runs for the same PR share `ci-pr-<number>` and superseded runs are canceled.
- Non-PR runs get a unique group (`push-<run_id>` or `workflow_dispatch-<run_id>`), so a new `main` push does not cancel a running verification or deployment.
- The `deploy` job adds `concurrency.group: github-pages` with `cancel-in-progress: false`, so only one Pages deployment is active at a time. If several deployments queue, GitHub keeps one pending job and the newest pending run replaces the older pending one; the active job finishes.

Permissions:

```yaml
permissions:
  contents: read
```

The `verify` job keeps only `contents: read`. The `deploy` job declares:

```yaml
permissions:
  pages: write
  id-token: write
```

There is no `pull_request_target` trigger, no repository secret, and no third-party action.

## 4. Jobs and steps

| Job | Display name | Runs when | Timeout | Environment |
| --- | --- | --- | --- | --- |
| `verify` | Verify | `pull_request` to `main`, `push` to `main`, or `workflow_dispatch` | 10 min | None |
| `deploy` | Deploy to GitHub Pages | `needs: verify` succeeds, event is not `pull_request`, and ref is `refs/heads/main` | 10 min | `github-pages` (environment URL comes from `steps.deployment.outputs.page_url`) |

### 4.1 `verify`

Steps in order:

1. `actions/checkout` with `persist-credentials: false`.
2. `actions/setup-node` with `node-version-file: .nvmrc` and `cache: npm`.
3. `Compute GitHub Pages base path` — sets `base_path` to an empty string for `<owner>/<owner>.github.io` user/org sites, and to `/<repo>` for all other repositories.
4. `npm ci` — lockfile-only install.
5. `npm run lint`.
6. `npm run typecheck` — runs `next typegen && tsc --noEmit`, so route types exist on a clean checkout.
7. `npm run build` with `NEXT_PUBLIC_BASE_PATH` set to the computed base path — produces the static export in `out/`.
8. `Verify static export` — requires `out/` to contain `index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll`, `features/index.html`, `pricing/index.html`, `about/index.html`, and `_next/static/`; requires the home, features, pricing, and about page markers; and, when a base path is set, requires the `/_next/` asset prefix to include it.
9. On non-PR runs from `main` only: `actions/upload-pages-artifact` uploads `out/` as the `github-pages` artifact, including hidden files (`.nojekyll`).

The `verify` job has no environment and no deployment secrets. On a pull request the upload step is skipped, so a PR cannot produce a deployable Pages artifact. If verification fails on `main`, no artifact is uploaded and `deploy` does not run.

### 4.2 `deploy`

Condition: `needs: verify` succeeded, event is not `pull_request`, and `github.ref == 'refs/heads/main'`.

Steps:

1. `Deploy to GitHub Pages` invokes `actions/deploy-pages` with the default `github-pages` artifact name. It uses GitHub Pages OIDC (`id-token: write`) and the Pages deployment API (`pages: write`).

`deploy` contains no checkout, `npm ci`, `npm install`, `next build`, or test command. The job URL comes from `steps.deployment.outputs.page_url`.

### 4.3 Pinned actions

Update versions by bumping the full commit SHA and the version comment together after reviewing the upstream release.

| Action | Version | Commit SHA |
| --- | --- | --- |
| `actions/checkout` | v7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/setup-node` | v7.2.0 | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` |
| `actions/upload-pages-artifact` | v5.0.1 | `184611a949513b20f61dfa428290541c8711cfdf` |
| `actions/deploy-pages` | v5.0.1 | `368f82528645a54fb793d4d04e342629a3f51346` |

## 5. GitHub repository configuration

These settings live in GitHub, not in the repository. The workflow assumes:

### 5.1 Enable GitHub Pages

1. Open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Save if prompted.

If Pages is not enabled, the `Deploy to GitHub Pages` job cannot publish the artifact and the Pages URL returns 404. Enabling the source does not require a deployment branch or folder; the artifact workflow owns publication.

For this repository, the default project-site URL is:

```text
https://shaj-ed.github.io/focus-flow/
```

The exact URL is shown in the `Deploy to GitHub Pages` job and its environment link after a successful deployment.

### 5.2 `github-pages` environment

GitHub Pages uses the `github-pages` environment created for Pages deployments. The workflow does not require repository secrets or deployment variables. If you add environment protection rules (required reviewers or an allowed-branch policy), keep `main` allowed so normal deployments can proceed; required reviewers will make every deployment wait for approval.

### 5.3 Branch protection (recommended)

Protect `main` with:

- Require a pull request before merging.
- Require status checks to pass, including the `Verify` job from the `CI/CD` workflow after the first run reports it.

Pull-request runs use a read-only `GITHUB_TOKEN` and cannot upload or deploy the Pages artifact.

### 5.4 Custom domains and repository names

The base-path computation targets standard GitHub Pages URLs:

- Repository `<owner>/<owner>.github.io` (or an organization site named `<owner>.github.io`): base path `""`.
- Any other repository: base path `/<repo>`.

Renaming the repository automatically changes the next build's base path. A custom domain or a CNAME changes hosting from a subpath to a root URL and would require revisiting `basePath` (and likely adding `actions/configure-pages` or explicit site configuration); custom domains are not configured by this change. The fictional metadata URL in `lib/site.ts` (`https://focusflow.example`) is intentionally placeholder content and is unrelated to the Pages base path.

## 6. GitHub Pages serving behavior

- **Subpath hosting:** With `basePath: "/focus-flow"`, `next/link`, CSS, JavaScript, fonts, and the favicon are generated under `/focus-flow/`. The home page is `/focus-flow/`, Features is `/focus-flow/features/`, Pricing is `/focus-flow/pricing/`, and About is `/focus-flow/about/`.
- **Trailing slashes:** `trailingSlash: true` emits `<route>/index.html`, so GitHub Pages serves the static directory index at the trailing-slash URL emitted by Next.js links. Requests without the slash are redirected by GitHub Pages to the slash form; use the trailing-slash URLs in checks.
- **Static files:** `robots.txt` and `sitemap.xml` are exported at the artifact root and served under the base path (`/focus-flow/robots.txt`, `/focus-flow/sitemap.xml`).
- **404 page:** The export includes `404.html` at the artifact root with assets prefixed by the base path. GitHub Pages serves this branded page for unknown paths under the project site.
- **Hidden assets:** `public/.nojekyll` is copied to `out/.nojekyll` and uploaded with `include-hidden-files: true`. `_next/` files are served as static assets; the artifact deployment does not run Jekyll.
- **Caching:** GitHub Pages controls response caching; the workflow does not provide custom response headers.
- **Placeholder metadata:** Canonical URLs, Open Graph URLs, `sitemap.xml`, and `robots.txt` still use the fictional `https://focusflow.example` origin from `lib/site.ts`, matching the project's fictional-domain convention. This is not a deployment failure.

## 7. Rollback and recovery

There is no custom rollback workflow, release directory, or on-host retention in the GitHub Pages design.

- **Revert a bad deployment:** Revert the offending commit on `main` and push. The normal workflow runs verification and deploys the reverted content to GitHub Pages.
- **Manual redeploy:** Run **Actions → CI/CD → Run workflow** from the `main` branch. It verifies the current commit, uploads a fresh Pages artifact, and deploys it.
- **Deployment history:** GitHub records Pages deployments in the repository's environments/deployments views. Use GitHub's deployment views for history; the workflow itself does not write custom metadata.
- **Failed build or deploy:** A failed `verify` job uploads nothing and skips `deploy`. A failed `deploy` leaves the previous successful Pages deployment active.

## 8. Troubleshooting

| Symptom | Likely cause | Action |
| --- | --- | --- |
| Workflow does not run on a push | Push was to a branch other than `main`, or the workflow file is not on the default branch | Push or open a PR against `main`; confirm `.github/workflows/ci-cd.yml` exists on `main` |
| `Deploy to GitHub Pages` fails or Pages URL returns 404 | Pages source is not set to **GitHub Actions** | Enable **Settings → Pages → Build and deployment → Source → GitHub Actions**, then dispatch the workflow from `main` |
| Actions shows a failed `pages build and deployment` / `jekyll-build-pages` run | Pages was briefly set to deploy from a branch, so GitHub ran Jekyll over repository Markdown instead of the Next export | Confirm **Settings → Pages → Source → GitHub Actions** and use the `CI/CD` workflow for deployment; branch-based Jekyll builds are not part of this site |
| Deploy job is skipped after `workflow_dispatch` | Workflow was dispatched from a branch other than `main` | Dispatch again with `main` selected |
| CSS, JS, or fonts return 404 at `shaj-ed.github.io` | Build ran without the project base path, or a custom domain/root hosting was assumed | Run through the workflow on `main` so `NEXT_PUBLIC_BASE_PATH=/focus-flow` is set; check `out/index.html` for `/focus-flow/_next/` |
| Links point to `/features` instead of `/focus-flow/features/` | Build was produced with an empty `NEXT_PUBLIC_BASE_PATH`, or `basePath`/`trailingSlash` was removed from `next.config.ts` | Restore the workflow base-path step and `next.config.ts` options, rebuild, and redeploy |
| `/about` redirects to `/about/` | `trailingSlash: true` is intentional | Use trailing-slash URLs |
| A second deployment stays queued | `github-pages` concurrency allows one active Pages deployment | Wait for the active deployment to finish; only the newest pending run is kept |
| `Verify` fails on a clean checkout with missing Next.js route types | `next typegen` was skipped | Run `npm run typecheck` (it includes `next typegen`) |
| `npm ci` warns about engine versions locally | Local Node is older than `.nvmrc` / `engines.node >=24.0.0` | Switch to Node 24 (`nvm use`, `fnm use`, or equivalent) before installing |
| Canonical/sitemap URLs show `focusflow.example` | Intentional fictional metadata in `lib/site.ts` | Leave as-is unless the project intentionally adopts a real domain |

## 9. Verification status

Verified locally under Node 24.24.0:

- `npm ci`, `npm run lint`, `npm run typecheck`, and `npm run build` succeed.
- A build with `NEXT_PUBLIC_BASE_PATH=/focus-flow` emits `out/index.html`, `out/404.html`, `out/robots.txt`, `out/sitemap.xml`, `out/.nojekyll`, `out/features/index.html`, `out/pricing/index.html`, `out/about/index.html`, and `out/_next/static/`; page markers are present and links/assets use `/focus-flow/` with trailing slashes.
- Workflow YAML parses; every remote action is an official GitHub action pinned to a full commit SHA; no `pull_request_target` trigger, repository secrets, install/build steps in `deploy`, or third-party actions exist.

Verified live on GitHub on 2026-12-24:

- Repository Pages is enabled with `build_type: workflow`. `CI/CD` run #3 on commit `ebc81fb` passed both `Verify` (including the Pages artifact upload) and `Deploy to GitHub Pages`.
- `https://shaj-ed.github.io/focus-flow/`, `/focus-flow/features/`, `/focus-flow/pricing/`, `/focus-flow/about/`, `/focus-flow/robots.txt`, and `/focus-flow/sitemap.xml` return HTTP 200.
- Unknown paths return the branded 404 page with HTTP 404, and HTML assets and internal links use `/focus-flow/` with trailing slashes.
- A historical `pages build and deployment` run failed because GitHub Jekyll tried to parse Liquid-like syntax in `docs/CI_CD.md` while the repository was briefly on a branch-based Pages setting. Pages is now set to **GitHub Actions**, and the runbook no longer contains Liquid delimiters.

Not yet rehearsed:

- Rollback by reverting a commit on `main` or manually dispatching the workflow from `main` remains an operational drill.
