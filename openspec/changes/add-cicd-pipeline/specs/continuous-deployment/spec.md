# Spec Delta

## Purpose

Delivers the verified static production artifact from the `main` branch to GitHub Pages with scoped permissions, correct project-site paths, serialized deployments, and rollback through source control.

## ADDED Requirements

### Requirement: Deployment follows verified `main` CI

GitHub Pages deployment SHALL run only after the `verify` job succeeds for a `push` to `main` or an authorized manual dispatch from `main`; pull requests, failed runs, cancelled runs, and non-`main` branches MUST NOT deploy.

#### Scenario: Pull request passes validation

- **WHEN** a pull request's verification job succeeds
- **THEN** no deployment job runs and no Pages artifact is uploaded

#### Scenario: `main` push or manual dispatch succeeds

- **WHEN** the workflow runs from `refs/heads/main` and `verify` succeeds
- **THEN** the deployment job becomes eligible to run for that workflow run

#### Scenario: Verification fails or is cancelled

- **WHEN** verification fails or is cancelled for a commit on `main`
- **THEN** deployment does not run for that commit and the previously deployed Pages content remains live

#### Scenario: Manual dispatch targets another branch

- **WHEN** the workflow is dispatched from a branch other than `main`
- **THEN** the deployment job is skipped

### Requirement: GitHub Pages deployment environment and scoped permissions

The deployment job SHALL target the `github-pages` environment, declare only the permissions needed for Pages publication, and rely on no long-lived deployment secrets.

#### Scenario: Deployment job runs

- **WHEN** the deployment job starts
- **THEN** it has `pages: write` and `id-token: write` permissions, targets the `github-pages` environment, and uses the `github-pages` artifact

#### Scenario: Verification job runs

- **WHEN** the verification job runs
- **THEN** it has only `contents: read` permission and no `pages: write`, `id-token: write`, or custom deployment secrets

### Requirement: Artifact-only deployment

The deployment job SHALL deploy only the static artifact uploaded by the same verified workflow run and MUST NOT check out source code, install dependencies, or rebuild application code.

#### Scenario: Deployment job steps execute

- **WHEN** the deployment job executes
- **THEN** it invokes `actions/deploy-pages` without a checkout, dependency installation, or build command

#### Scenario: Artifact is missing

- **WHEN** the expected `github-pages` artifact is missing or incomplete
- **THEN** deployment fails and the previous GitHub Pages deployment remains active

### Requirement: Correct GitHub Pages project-site paths

The build SHALL set the Next.js base path for the repository's GitHub Pages URL and use trailing-slash directory indexes so routes, assets, and the branded 404 page resolve on GitHub Pages.

#### Scenario: Project site is built

- **WHEN** the repository is a project site such as `<owner>/<repo>`
- **THEN** the build uses `/<repo>` as `basePath`, exported links and `_next/` assets include that prefix, and routes are emitted as directory indexes such as `features/index.html` and loaded at `/repo/features/`

#### Scenario: Unknown route is requested

- **WHEN** a visitor requests a path that does not exist under the project site
- **THEN** GitHub Pages serves the exported branded `404.html`, whose assets and links resolve under the base path

#### Scenario: GitHub Pages is not configured

- **WHEN** the repository's Pages source is not set to GitHub Actions
- **THEN** deployment cannot publish and the runbook documents enabling **Settings → Pages → Source → GitHub Actions**

### Requirement: Serialized GitHub Pages deployments

The pipeline SHALL allow at most one GitHub Pages deployment at a time and SHALL NOT cancel an in-progress deployment when a newer deployment is requested.

#### Scenario: Another deployment is requested during publication

- **WHEN** a second workflow run from `main` reaches the deployment job while the first is publishing
- **THEN** the second run waits in the `github-pages` concurrency group and starts only after the active deployment finishes

#### Scenario: Several deployments queue

- **WHEN** more than one newer deployment is pending in the `github-pages` group
- **THEN** GitHub retains the newest pending run and supersedes older pending runs without interrupting the active deployment

### Requirement: Rollback and recovery through `main`

Operators SHALL be able to restore earlier content by reverting on `main` or manually dispatching the workflow from `main`, with the same verification and artifact-only deployment path.

#### Scenario: A deployed change is defective

- **WHEN** an operator reverts the offending commit on `main` and pushes
- **THEN** the workflow verifies the reverted commit, uploads its static artifact, and deploys it to GitHub Pages

#### Scenario: Operator redeploys the current `main` commit

- **WHEN** an operator runs the workflow manually from the `main` branch
- **THEN** the workflow verifies the current commit, uploads a fresh Pages artifact, and deploys it

#### Scenario: Rollback is requested outside `main`

- **WHEN** an operator attempts to dispatch the workflow from another branch
- **THEN** verification runs but nothing is uploaded or deployed

### Requirement: Credential-free deployment boundary

Deployment SHALL NOT require SSH keys, hosting passwords, repository secrets, or self-managed host configuration, and credentials SHALL NOT appear in logs, artifacts, or the repository.

#### Scenario: Repository and workflow are inspected

- **WHEN** the repository and workflow files are reviewed
- **THEN** no deployment secrets, private keys, host variables, or SSH/Nginx deployment scripts are present, and only the GitHub-managed `github-pages` token permissions are used for publication

#### Scenario: Pull request job executes

- **WHEN** a pull-request verification job runs
- **THEN** no `github-pages` deployment credential or write token is available to it
