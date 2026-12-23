# Spec Delta

## Purpose

Delivers the verified static production artifact from the `master` branch to a production host with gated rollout, health verification, and rollback while keeping deployment credentials scoped to production jobs.

## ADDED Requirements

### Requirement: Deployment follows verified `master` CI

Production deployment SHALL be triggered only by a successful `master` CI workflow or an authorized manual production dispatch; pull requests and failed or cancelled CI runs MUST NOT deploy.

#### Scenario: Pull request passes validation

- **WHEN** a pull request's CI workflow succeeds
- **THEN** no production deployment job runs

#### Scenario: `master` CI succeeds

- **WHEN** a `master` CI workflow completes successfully
- **THEN** the production deployment workflow becomes eligible to run for that commit

#### Scenario: `master` CI fails or is cancelled

- **WHEN** a `master` CI workflow fails or is cancelled
- **THEN** production deployment does not run for that commit

### Requirement: Protected production environment

Every production deployment job SHALL target a protected GitHub `production` environment with required reviewers and deployment branches restricted to `master`.

#### Scenario: Deployment awaits approval

- **WHEN** a deployment run reaches the production job and required reviewers have not approved it
- **THEN** no deployment command executes until an authorized reviewer approves the run

#### Scenario: Non-`master` ref requests production

- **WHEN** a workflow from a branch other than `master` attempts to use the production environment
- **THEN** the environment rejects the deployment

### Requirement: Artifact-only rollout

Deployment SHALL use only the immutable static artifact produced by the triggering successful `master` CI workflow and MUST NOT reinstall dependencies or rebuild application code.

#### Scenario: Artifact identity matches the run

- **WHEN** the deployment job downloads its artifact
- **THEN** the artifact name and recorded commit SHA match the triggering workflow's commit and the files being uploaded are that artifact's static output

#### Scenario: Artifact is missing or incomplete

- **WHEN** the expected artifact cannot be downloaded or fails its integrity check
- **THEN** deployment fails before changing the active production release

### Requirement: Isolated releases with atomic activation

Each deployment SHALL upload files into a new commit-addressed release directory and activate the release with an atomic switch so that a partially uploaded release is never served to users.

#### Scenario: Upload is interrupted

- **WHEN** transfer to the new release directory fails partway through
- **THEN** the previously active release remains served unchanged

#### Scenario: Upload completes

- **WHEN** the new release directory is complete and verified
- **THEN** the active release switches to it atomically and requests immediately resolve to the new files

### Requirement: Post-deployment smoke verification

After activating a release, the pipeline SHALL request the production site over HTTPS for the home page and at least one non-root route and verify a successful response with content from the deployed build.

#### Scenario: Release is healthy

- **WHEN** activation succeeds and every smoke request returns the expected status and page marker
- **THEN** the deployment is marked successful and the release is recorded as the active known-good release

#### Scenario: Release is unhealthy

- **WHEN** activation fails or any smoke request returns an unexpected status or content
- **THEN** the deployment is marked failed and rollback begins automatically

### Requirement: Automatic rollback

If activation or smoke verification fails and a previous known-good release exists, the pipeline SHALL restore that release automatically before reporting the failure.

#### Scenario: Smoke check fails with a previous release

- **WHEN** the new release fails smoke verification and a previous active release exists
- **THEN** the pipeline atomically restores the previous release and reports the deployment as failed

#### Scenario: First deployment fails

- **WHEN** the first release on a host fails activation or smoke verification and no previous release exists
- **THEN** the pipeline reports the failure without leaving a partially active release

### Requirement: Manual rollback

An authorized operator SHALL be able to dispatch the production workflow to activate a previously deployed release identified by commit SHA, without rebuilding, and that rollback SHALL pass the same smoke verification.

#### Scenario: Operator restores an earlier release

- **WHEN** an authorized operator dispatches the workflow with a commit SHA recorded as a deployed release
- **THEN** that release is activated, smoke-verified, and recorded as the active release

#### Scenario: Operator requests an unknown release

- **WHEN** the dispatch names a commit SHA with no recorded release directory on the host
- **THEN** the workflow fails without changing the active release

### Requirement: Serialized production deployments

The pipeline SHALL allow at most one production release activation at a time and SHALL queue, rather than cancel, a newer deployment while activation or verification is in progress.

#### Scenario: Another deployment is requested during rollout

- **WHEN** a second production deployment is triggered while the first is deploying or verifying
- **THEN** the second run waits and begins activation only after the first run finishes

### Requirement: Scoped deployment credentials

Deployment credentials SHALL be available only to the production deployment job after environment gating, MUST NOT be passed to CI or pull-request jobs, and MUST NOT appear in logs, artifacts, or the repository.

#### Scenario: CI or pull-request job executes

- **WHEN** a CI validation job runs
- **THEN** no SSH private key, host credential, or production token is available to that job

#### Scenario: Deployment logs are published

- **WHEN** the deployment job emits command output
- **THEN** credentials and secret-derived values are masked or excluded

### Requirement: Host identity and least-privilege access

The deployment SHALL verify the production host's SSH key against a pinned known-host entry and SHALL log in with a dedicated non-root account whose write access is limited to the release root.

#### Scenario: Host key does not match

- **WHEN** the host presents a key that differs from the pinned known-host entry
- **THEN** the connection is rejected before any deployment command runs

#### Scenario: Deployment account is compromised or misused

- **WHEN** the deployment account attempts to write outside its release root or run privileged commands
- **THEN** host permissions deny the operation

### Requirement: Release audit and retention

Every deployment SHALL record the commit SHA, workflow run, actor, timestamp, and previous active release in the workflow summary and on-host metadata, and the host SHALL retain recent successful releases for rollback without pruning the active or previous release.

#### Scenario: Deployment completes

- **WHEN** a deployment succeeds or rolls back
- **THEN** the workflow summary identifies the deployed commit, source run, actor, outcome, and previous release

#### Scenario: Old releases are pruned

- **WHEN** the number of retained release directories exceeds the configured retention limit
- **THEN** only releases older than the retention window are removed, and the active and immediately previous known-good releases are always kept
