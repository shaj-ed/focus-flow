# Spec Delta

## Purpose

Provides repeatable validation of every proposed change and produces one verified static production artifact from the `master` branch for later deployment.

## ADDED Requirements

### Requirement: Pull request verification

The pipeline SHALL verify linting, TypeScript types, and a production static build for every pull request targeting `master`, and SHALL report each result as a status check on the pull request's head commit.

#### Scenario: Pull request is opened or updated

- **WHEN** a pull request targeting `master` is opened, synchronized, or reopened
- **THEN** the pipeline runs lint, type, and build verification for that head commit and reports the results on the pull request

#### Scenario: A required check fails

- **WHEN** linting, type checking, or the production build fails for a pull request
- **THEN** the pipeline finishes with a failing status and does not produce a deployable artifact

#### Scenario: Validation succeeds

- **WHEN** linting, type checking, and the production build all succeed for a pull request
- **THEN** all reported validation checks succeed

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

### Requirement: Static production build in CI

CI SHALL build a production static export and fail the workflow if the build fails or does not produce static output.

#### Scenario: Build succeeds

- **WHEN** the production build completes successfully
- **THEN** CI contains a static export of all public routes, the not-found page, `robots.txt`, and `sitemap.xml`

#### Scenario: Build fails

- **WHEN** the production build exits with an error or produces no static output
- **THEN** the CI workflow fails and no artifact is made available for deployment

### Requirement: One verified artifact per `master` commit

A successful `master` workflow SHALL produce exactly one deployable artifact labeled with the full commit SHA, and downstream deployment SHALL use that artifact without rebuilding the application.

#### Scenario: Change lands on `master`

- **WHEN** a commit is pushed to `master` and all verification checks succeed
- **THEN** the workflow uploads one production static artifact whose identity includes the commit SHA

#### Scenario: Deployment consumes the artifact

- **WHEN** the deployment job runs for a `master` workflow
- **THEN** it downloads the artifact produced by that workflow and does not run installation or a Next.js build

#### Scenario: Verification fails on `master`

- **WHEN** any verification check fails for a commit on `master`
- **THEN** no deployable artifact is uploaded and deployment is not triggered

### Requirement: Superseded pull request runs stop

The pipeline SHALL cancel an in-progress pull-request validation run when a newer commit is pushed to the same pull request, while production deployment runs are not cancelled by newer activity.

#### Scenario: New commit is pushed to a pull request

- **WHEN** a pull request already has an in-progress validation run and a newer commit is pushed
- **THEN** the older run is cancelled and validation starts for the newer head commit

#### Scenario: Main deployment is in progress

- **WHEN** a production deployment is running and another commit lands on `master`
- **THEN** the running deployment is allowed to finish and the newer deployment waits for it

### Requirement: Least-privilege CI execution

CI validation jobs SHALL use a read-only repository token and SHALL NOT receive deployment credentials.

#### Scenario: Pull request job executes

- **WHEN** a validation job runs for a pull request, including one from a fork
- **THEN** its token can read repository contents only and no deployment secrets are available to it

#### Scenario: Workflow logs are produced

- **WHEN** CI commands emit output
- **THEN** no secret value appears in logs or uploaded artifacts
