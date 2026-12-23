# Proposal

## Why

FocusFlow has lint, type-check, and build scripts, but no automation verifies them on pull requests and no repeatable path publishes the static marketing site. Adding a GitHub Actions pipeline gives every change the same checks, builds the production static export once, and deploys it to GitHub Pages using the official Pages actions and scoped token permissions.

## What Changes

- Add pull-request verification for `main` that installs from `package-lock.json`, generates Next.js route types, and runs lint, type-check, and a production static build with read-only permissions.
- Add a `push`-to-`main` and manually dispatchable workflow that runs the same verification, uploads the verified `out/` directory as the GitHub Pages artifact, and deploys it in a separate job using `actions/deploy-pages`.
- Configure the Next.js build for static export and GitHub Pages: enable `output: "export"`, read `basePath` from `NEXT_PUBLIC_BASE_PATH`, enable `trailingSlash: true`, add `public/.nojekyll`, and remove `cacheComponents` and `partialPrefetching`, which Next.js does not support with static export. Add `export const dynamic = "force-static"` to the generated `robots.ts` and `sitemap.ts` metadata routes, which Next.js requires under static export. No page content, routes, client interactions, or data change.
- Compute the GitHub Pages project-site base path in the workflow (`/<repo>` for non-user sites, empty for `<owner>.github.io`) and pass it to the build so links and `_next/` assets resolve under the repository's Pages URL.
- Remove the `next start` script, which Next.js rejects when `output: "export"` is set, and document previewing `out/` with any static file server.
- Pin the Node.js version, document the one-time GitHub Pages setting, deployment behavior, rollback path, and verification steps.
- **BREAKING**: production serving moves from a Next.js Node.js runtime expectation to a GitHub Pages static site under a repository subpath; any future feature needing a Next.js server would require revisiting the deployment mode.

## Capabilities

### New Capabilities

- `continuous-integration`: automated pull-request and `main`-branch verification, route type generation, static-export build with GitHub Pages base path, and verified Pages artifact upload.
- `continuous-deployment`: least-privilege deployment of the uploaded static artifact to GitHub Pages, project-site path handling, serialized Pages deployments, and rollback through `main`.

### Modified Capabilities

None. No existing OpenSpec capabilities are defined.

## Impact

- Build and repository configuration: `next.config.ts`, `package.json` (`engines`, self-contained `typecheck`, removal of `start`), new `.nvmrc`, new `public/.nojekyll`, new `.github/workflows/ci-cd.yml`, and documentation under `docs/` and `README.md`.
- Static-export and Pages directives only: `app/robots.ts` and `app/sitemap.ts` add `export const dynamic = "force-static"` as required by Next.js when `output: "export"` is set. No other application code (`app/`, `components/`, `lib/`), dependencies, or runtime data are changed.
- External configuration: GitHub Pages must be enabled with **Settings → Pages → Build and deployment → Source → GitHub Actions**. No repository secrets, deployment variables, or self-managed host are required.
- No secrets or generated build output are committed.

## Assumptions

- The deployment target is GitHub Pages for the existing repository (`shaj-ed/focus-flow`), served at a project-site URL such as `https://shaj-ed.github.io/focus-flow/`.
- GitHub Pages is enabled manually by a repository administrator after the workflow is pushed; the workflow cannot change repository settings with the default read-only verification token.
- A custom domain is out of scope. The workflow's base-path computation covers standard `<owner>.github.io/<repo>` project sites and `<owner>.github.io` user/org sites; adopting a custom domain would require revisiting base-path configuration.
- Production deploys originate from the default branch `main`; no staging environment is added in this change.
- The project's fictional metadata URL (`https://focusflow.example`) remains placeholder content; smoke/manual checks use the live Pages URL.
