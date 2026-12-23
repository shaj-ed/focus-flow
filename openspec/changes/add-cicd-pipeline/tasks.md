# Tasks

## 1. Build Configuration and Toolchain

- [x] 1.1 Add `.nvmrc` containing `24` and set `engines.node` to `>=24.0.0` in `package.json`; sync any root metadata required in `package-lock.json` without changing dependency versions. Verify `.nvmrc` and `node -p "require('./package.json').engines.node"` return the expected values, and `npm ci` succeeds with no dependency changes.
- [x] 1.2 Update `package.json` scripts: change `typecheck` to `next typegen && tsc --noEmit` and remove `start`, since `next start` rejects `output: "export"`. Verify after deleting generated `.next` and `next-env.d.ts` that `npm run typecheck` regenerates types and passes, and `package.json` no longer exposes `start`.
- [x] 1.3 Update `next.config.ts` to add `output: "export"`, read `basePath` from `NEXT_PUBLIC_BASE_PATH`, and set `trailingSlash: true` while keeping existing routes, `typedRoutes`, and other non-conflicting config; add `export const dynamic = "force-static"` to the `app/robots.ts` and `app/sitemap.ts` metadata routes and add `public/.nojekyll`. Verify `npm run lint`, `npm run typecheck`, and `npm run build` pass, and `out/` contains `index.html`, `features/index.html`, `pricing/index.html`, `about/index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll`, and `_next/static/`.

## 2. GitHub Actions CI/CD Workflow

- [x] 2.1 Create `.github/workflows/ci-cd.yml` with triggers for `pull_request` targeting `main`, `push` to `main`, and `workflow_dispatch`; set top-level `permissions: contents: read`, PR-cancelling workflow concurrency, and a `verify` job using pinned official `actions/checkout`, `actions/setup-node` (`.nvmrc`, npm cache), base-path computation, `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build` with `NEXT_PUBLIC_BASE_PATH`, and static-output checks. Verify the YAML parses, every remote `uses:` is an official action pinned to a full SHA, and the verify job has only `contents: read` permission.
- [x] 2.2 Add `actions/upload-pages-artifact` to the `verify` job: upload `out/` with `include-hidden-files: true` only when `github.event_name != 'pull_request' && github.ref == 'refs/heads/main'`. Verify the upload step is skipped for pull requests and that local static-output checks pass against a build with `NEXT_PUBLIC_BASE_PATH=/focus-flow`.
- [x] 2.3 Add the `deploy` job that needs `verify`, runs only when the event is not `pull_request` and the ref is `refs/heads/main`, targets the `github-pages` environment, declares `pages: write` and `id-token: write` permissions, uses job-level `concurrency.group: github-pages` with `cancel-in-progress: false`, and invokes pinned `actions/deploy-pages`. Verify the job contains no checkout, install, or build commands, and its `needs`/`if`/environment/concurrency fields match `design.md`.
- [x] 2.4 Remove the self-managed rollout action and SSH/Nginx deployment path so the repository contains no unused host deployment scripts or credentials. Verify no `.github/actions/rollout` files remain and no secrets or host variables are referenced by the workflow.

## 3. GitHub Pages Build Configuration

- [x] 3.1 Configure the project-site base path in the workflow (`/<repo>` for repositories other than `<owner>.github.io`, empty for user/org sites) and pass it to the build as `NEXT_PUBLIC_BASE_PATH`; verify a build with `/focus-flow` emits links and `_next/` assets prefixed by `/focus-flow/` and directory-index route files.
- [x] 3.2 Add `public/.nojekyll` and verify `out/.nojekyll` is present and included by the Pages artifact upload via `include-hidden-files: true`.

## 4. Documentation and Runbook

- [x] 4.1 Replace `docs/CI_CD.md` with a GitHub Pages runbook covering workflow triggers and jobs, base-path computation, Pages artifact upload, `github-pages` environment and permissions, the **Settings → Pages → Source → GitHub Actions** prerequisite, Pages serving behavior (subpath, trailing slashes, 404, `.nojekyll`), rollback by revert/manual dispatch, and troubleshooting. Verify every workflow/job/action/script name matches the implemented files and `README.md` links to the document.
- [x] 4.2 Update `README.md` and the affected current-state sections of `docs/ARCHITECTURE.md` for static export, `basePath`, `trailingSlash`, GitHub Pages hosting, the pinned Node version, `.nvmrc`, self-contained `typecheck`, removal of `start`, and previewing `out/` with any static file server. Verify `README.md`'s scripts table matches `package.json` and a search finds no stale claims that `cacheComponents`, `partialPrefetching`, `next start`, Nginx, or SSH rollout are active.
- [x] 4.3 Update the OpenSpec proposal, design, specs, and tasks from `add-cicd-pipeline` to describe the GitHub Pages architecture and `main` branch; run `openspec validate "add-cicd-pipeline" --strict` and verify it exits successfully.

## 5. Integration Verification

- [x] 5.1 Run `npm ci`, `npm run lint`, `npm run typecheck`, and `npm run build` from a clean generated state under Node 24; confirm all pass, all expected static files exist in `out/`, page markers are present, and the base-path build links/assets use `/focus-flow/` with trailing slashes.
- [x] 5.2 Perform a static CI review: confirm workflow YAML parses, all remote actions are official GitHub actions pinned to full SHAs, the workflow has no `pull_request_target`, no repository secrets, no write permissions in `verify`, no install/build in `deploy`, and no stale SSH/Nginx files or references remain.
- [x] 5.3 Verify live GitHub Actions execution and GitHub Pages publication after enabling Pages with **Source → GitHub Actions**: run #3 passed `Verify` and `Deploy to GitHub Pages`, the live routes and metadata files return 200, and unknown paths return the branded 404.

## Workflow follow-up

- [x] Enable **Settings → Pages → Build and deployment → Source → GitHub Actions** in `shaj-ed/focus-flow` (confirmed `build_type: workflow`); check whether repository branch protection should require the `Verify` check on `main`.
- [x] Push the updated workflow to `main` and confirm both `Verify` and `Deploy to GitHub Pages` jobs succeed.
- [x] Open the deployed Pages URL and confirm `/`, `/features/`, `/pricing/`, `/about/`, `/robots.txt`, `/sitemap.xml`, and an unknown path returning the branded 404 page, with assets loading under `/focus-flow/`.
- [ ] Rehearse recovery by reverting a harmless commit on `main` (or manually dispatching the workflow from `main`) and confirm the Pages site updates to the intended content.
- [ ] Archive the change (`openspec archive "add-cicd-pipeline"`) only after the recovery check is verified.
