# Spec Delta

## Purpose

Provides repeatable validation of every proposed change and produces one verified GitHub Pages artifact from the `main` branch for deployment.

## ADDED Requirements

### Requirement: Pull request verification

The pipeline SHALL verify linting, TypeScript types, and a production static build for every pull request targeting `main`, and SHALL report each result as a status check on the pull request's head commit.

#### Scenario: Pull request is opened or updated

- **WHEN** a pull request targeting `main` is opened, synchronized, or reopened
- **THEN** the pipeline runs lint, type, and build verification for that head commit and reports the results on the pull request

#### Scenario: A required check fails

- **WHEN** linting, type checking, or the production build fails for a pull request
- **THEN** the pipeline finishes with a failing status and does not produce a deployable artifact

#### Scenario: Validation succeeds

- **WHEN** linting, type checking, and the production build all succeed for a pull request
- **THEN** all reported validation checks succeed and no Pages artifact is uploaded

### Requirement: Route-aware type checking

Type checking SHALL validate Next.js generated route and layout types from a clean checkout, in addition to checked-in TypeScript sources.

#### Scenario: Clean checkout has no generated types

- **WHEN** type checking runs in a checkout with no `.next` directory
- **THEN** the pipeline generates Next.js route types before invoking the TypeScript compiler

#### Scenario: Typed route is invalid

- **WHEN** application code references a route that is not generated from the App Router structure
- **THEN** type checking fails

### Requirement: Reproducible dependency installation

CI installs SHALL use the committed npm lockfile so the dependency graph is identical locally and in CI.

#### Scenario: Lockfile and manifest disagree

- **WHEN** `package.json` and `package-lock.json` are out of sync
- **THEN** dependency installation fails before verification runs

#### Scenario: Clean install succeeds

- **WHEN** the committed manifest and lockfile are consistent
- **THEN** CI installs dependencies without updating the lockfile

### Requirement: Static production build for GitHub Pages

CI SHALL build a production static export using the GitHub Pages project base path and `trailingSlash: true`, and SHALL fail the workflow if the build fails or does not produce the expected static output.

#### Scenario: Build succeeds for a project site

- **WHEN** the production build completes successfully for a repository other than `<owner>.github.io`
- **THEN** CI produces `out/` with `index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll`, `features/index.html`, `pricing/index.html`, `about/index.html`, and `_next/static/`, with links and assets prefixed by the repository base path

#### Scenario: Build succeeds for a user or organization site

- **WHEN** the production build runs for a repository named `<owner>.github.io`
- **THEN** the base path is empty and the static export uses root-relative URLs

#### Scenario: Build fails or output is incomplete

- **WHEN** the production build exits with an error or a required static file or page marker is missing
- **THEN** the CI workflow fails and no Pages artifact is made available for deployment

### Requirement: One verified Pages artifact per `main` run

A successful non-pull-request workflow from `main` SHALL upload exactly one deployable Pages artifact from the verified build, and deployment SHALL use that artifact without rebuilding.

#### Scenario: Change lands on `main`

- **WHEN** a commit is pushed to `main` and all verification checks succeed
- **THEN** the workflow uploads the verified `out/` directory as the `github-pages` artifact, including hidden files such as `.nojekyll`

#### Scenario: Deployment consumes the artifact

- **WHEN** the deployment job runs for a `main` workflow
- **THEN** it deploys the artifact uploaded by that workflow and does not check out the repository, install dependencies, or run a Next.js build

#### Scenario: Verification fails on `main`

- **WHEN** any verification check fails for a commit on `main`
- **THEN** no Pages artifact is uploaded and the deployment job does not run

#### Scenario: Workflow is dispatched from a non-`main` branch

- **WHEN** a manual dispatch runs from a branch other than `main`
- **THEN** verification runs but artifact upload and deployment are skipped

### Requirement: Superseded pull request runs stop

The pipeline SHALL cancel an in-progress pull-request validation run when a newer commit is pushed to the same pull request, while production deployment jobs are not cancelled by newer activity.

#### Scenario: New commit is pushed to a pull request

- **WHEN** a pull request already has an in-progress validation run and a newer commit is pushed
- **THEN** the older run is cancelled and validation starts for the newer head commit

#### Scenario: A deployment is in progress

- **WHEN** a GitHub Pages deployment is running and another commit lands on `main`
- **THEN** the running deployment is allowed to finish, subject to the dedicated Pages concurrency group in the deployment spec

### Requirement: Least-privilege CI execution

CI validation jobs SHALL use a read-only repository token and SHALL NOT receive Pages write permission, OIDC token permission, or deployment credentials.

#### Scenario: Pull request job executes

- **WHEN** a validation job runs for a pull request, including one from a fork
- **THEN** its token can read repository contents only, it cannot upload or deploy a Pages artifact, and no deployment secrets are available to it

#### Scenario: Workflow logs are produced

- **WHEN** CI commands emit output
- **THEN** no secret or deployment token value appears in logs or uploaded artifacts
