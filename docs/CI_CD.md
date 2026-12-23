# FocusFlow — CI/CD Runbook

**Status:** Implemented in the repository. The GitHub environment, branch protection, production host, and TLS termination are provisioned out of band and are not automated here.

**Last updated:** 2026-12-24

**Related:** [README](../README.md) · [Architecture](./ARCHITECTURE.md) · [workflow](../.github/workflows/ci-cd.yml) · [rollout action](../.github/actions/rollout/action.yml) · [rollout script](../.github/actions/rollout/rollout.sh)

## 1. Overview

FocusFlow is a static marketing site. `npm run build` exports it with `output: "export"` to `out/`; production has no Node.js server. One GitHub Actions workflow, `.github/workflows/ci-cd.yml`, verifies every pull request and `master` push, uploads one immutable build artifact per successful `master` commit, and promotes that exact artifact to a self-managed static host over pinned SSH. A local composite action, `.github/actions/rollout`, holds the shared rollout logic for both deployment and manual rollback.

Design choices:

- **Official actions only, pinned to full commit SHAs** with version comments. The only non-remote action is the repository's own `./.github/actions/rollout`.
- **Read-only token.** Top-level `permissions: contents: read`; no job requests write permissions and no `pull_request_target` trigger exists.
- **Build once, deploy the artifact.** `deploy` downloads the artifact produced by the same workflow run. It never runs `npm ci`, `next build`, or any package installation. Pull-request runs build to verify but never upload a deployable artifact.
- **Protected production environment.** Both `deploy` and `rollback` target the `production` GitHub environment. Deployment secrets and variables exist only there and are passed only to the rollout action step.
- **Single writer.** `deploy` and `rollback` share the job-level `production-deploy` concurrency group with `cancel-in-progress: false`, so a second production run waits instead of interrupting activation or verification. GitHub keeps at most one pending job per group; a newer pending run replaces an older pending one, and the running job always finishes.
- **No managed hosting assumption.** Host, user, port, path, and public URL are environment configuration, not repository facts.
- **Atomic, reversible releases with health verification.** Files are uploaded to a new commit-addressed directory, `current` is switched with an atomic symlink replacement, and HTTP smoke checks decide whether the release stays live.
- **No hosting credentials in the repository or in CI jobs.** Only environment-scoped `production` secrets reach the rollout step.

## 2. Repository files

| File | Responsibility |
| --- | --- |
| `.github/workflows/ci-cd.yml` | Triggers, `verify`, `deploy`, and `rollback` jobs; artifact upload/download; environment and concurrency gates |
| `.github/actions/rollout/action.yml` | Composite action inputs/outputs for `deploy` and `rollback` |
| `.github/actions/rollout/rollout.sh` | Input validation, temporary SSH setup, rsync upload, atomic symlink switch, smoke checks, automatic rollback, metadata/history, pruning, step summary/output |
| `.nvmrc` | `24` — Node.js version used by `actions/setup-node` and recommended for local development |
| `package.json` | `engines.node >=24.0.0`; scripts `dev`, `build`, `lint`, `typecheck` |
| `next.config.ts` | `output: "export"`; no server-only Next.js features |
| `app/robots.ts`, `app/sitemap.ts` | Metadata routes with `export const dynamic = "force-static"` required by static export |
| `docs/CI_CD.md` | This runbook |

## 3. Triggers, permissions, and concurrency

| Trigger | Filter | Result |
| --- | --- | --- |
| `pull_request` | Base branch `master` | `verify` runs lint, typecheck, and build; canceled when a newer commit is pushed to the same PR. No artifact upload, no deployment, no secrets |
| `push` | Branch `master` | `verify` runs, uploads the artifact, then `deploy` waits for `production` approval and rolls out |
| `workflow_dispatch` | Input `rollback_to` (required, string) | `verify` and `deploy` are skipped; `rollback` validates the input and restores an existing release on the host |

Workflow-level concurrency:

```yaml
concurrency:
  group: ${{ github.event_name == 'pull_request' && format('ci-pr-{0}', github.event.pull_request.number) || format('{0}-{1}', github.event_name, github.run_id) }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

- PR runs for the same PR share `ci-pr-<number>` and superseded runs are canceled.
- Non-PR runs get a unique group (`push-<run_id>` or `workflow_dispatch-<run_id>`), so a new `master` push or dispatch never cancels a running verification or production job.
- `deploy` and `rollback` add the job-level `production-deploy` lock described above.

Permissions are declared once at workflow level:

```yaml
permissions:
  contents: read
```

There are no `permissions: write` blocks, no `pull_request_target`, and no third-party actions.

## 4. Jobs and steps

| Job | Display name | Runs when | Timeout | Environment |
| --- | --- | --- | --- | --- |
| `verify` | Verify | Every trigger except `workflow_dispatch` | 10 min | None |
| `deploy` | Deploy production | `needs: verify` succeeds and `push` to `refs/heads/master` | 15 min | `production` (`url: ${{ vars.PRODUCTION_URL }}`) |
| `rollback` | Roll back production | `workflow_dispatch` from `refs/heads/master` | 15 min | `production` (`url: ${{ vars.PRODUCTION_URL }}`) |

### 4.1 `verify`

Steps in order:

1. `actions/checkout` with `persist-credentials: false`.
2. `actions/setup-node` with `node-version-file: .nvmrc` and `cache: npm`.
3. `npm ci` — lockfile-only install.
4. `npm run lint`.
5. `npm run typecheck` — runs `next typegen && tsc --noEmit`, so route types exist on a clean checkout.
6. `npm run build` — produces the static export in `out/`.
7. Static-output check — requires `out/` to contain `index.html`, `features.html`, `pricing.html`, `about.html`, `404.html`, `robots.txt`, `sitemap.xml`, and `_next/static/`, and requires the home, features, pricing, and about markers that smoke checks also verify.
8. On `push` to `master` only: `actions/upload-artifact` uploads `out/` as `static-site-${{ github.sha }}` with `if-no-files-found: error` and `retention-days: 7`.

The job holds no deployment secrets and no environment. On a pull request the upload step is skipped, so a PR cannot produce a deployable artifact. If verification fails on `master`, the artifact is not uploaded and `deploy` does not run.

### 4.2 `deploy`

Condition: `github.event_name == 'push' && github.ref == 'refs/heads/master'`, with `needs: verify`.

Steps:

1. `actions/checkout` (`persist-credentials: false`).
2. `actions/download-artifact` downloads `static-site-${{ github.sha }}` into `artifact`. No `run-id` is supplied, so only the current run's artifact is eligible; the step fails if the artifact is missing.
3. `Roll out to production` invokes `./.github/actions/rollout` with `mode: deploy`, `sha: ${{ github.sha }}`, `artifact_dir: artifact`. Required secrets and variables are mapped to environment variables on this step only.

`deploy` contains no `npm ci`, `npm install`, `next build`, or test command. Before this job runs, GitHub waits for required reviewers on the `production` environment.

### 4.3 `rollback`

Condition: `github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/master'`.

Steps:

1. `Validate rollback target` — checks `inputs.rollback_to` against `^[0-9a-f]{40}$` and exposes it as the step output `sha`. It has no secrets and runs before checkout.
2. `actions/checkout` (`persist-credentials: false`).
3. `Roll back production` invokes `./.github/actions/rollout` with `mode: rollback` and `sha: ${{ steps.validate.outputs.sha }}`. There is no artifact download, install, or build.

Malformed input fails at validation before the rollout action runs. A valid but unknown or incomplete release fails on the host without changing `current`. The job still targets `production`, so the same reviewer and branch rules apply as for a deploy.

> Dispatch this workflow from the **`master` branch**. A dispatch from another branch skips `verify`, `deploy`, and `rollback`; nothing is deployed or rolled back, and the environment branch policy never has to reject the job.

### 4.4 Pinned actions

Update versions by bumping the full commit SHA and the version comment together after reviewing the upstream release.

| Action | Version | Commit SHA |
| --- | --- | --- |
| `actions/checkout` | v7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/setup-node` | v7.2.0 | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` |
| `actions/upload-artifact` | v7.0.2 | `cf430e030ddbb5b0abf93d22962f4752f3646cd9` |
| `actions/download-artifact` | v8.0.2 | `9000827ccba6bdab643e8b6fd33ac0654aef8333` |
| `./.github/actions/rollout` | local | Not remote; versioned with the repository |

The global environment variables `GITHUB_*` used by the rollout script come from the Actions runner; no extra repository variables are required.

## 5. GitHub configuration checklist

No remote is configured in this checkout, and these settings are not created by the workflow. After the repository is pushed to GitHub:

### 5.1 `production` environment

Create an environment named exactly **`production`** (Settings → Environments) and configure:

- **Required reviewers:** at least one person or team. Enable “Prevent self-review” where available.
- **Deployment branches and tags:** restrict to the `master` branch only.
- Keep required reviewers enabled for both automatic pushes and `workflow_dispatch` rollbacks.

### 5.2 Environment secrets and variables

Add everything below to the **`production` environment**, not to repository or organization scope.

| Kind | Name | Required | Format / notes |
| --- | --- | --- | --- |
| Secret | `DEPLOY_SSH_PRIVATE_KEY` | Yes | Full passphrase-less OpenSSH private key for the dedicated deploy account, including header/footer lines. Written to a temporary file with mode `600` inside a mode `700` directory and removed when the step exits |
| Secret | `DEPLOY_KNOWN_HOSTS` | Yes | Pinned host key line(s) in `known_hosts` format, verified out of band. For a non-default port (`DEPLOY_PORT` ≠ 22), the host token must be `[host]:port` as produced by `ssh-keyscan -p <port>`; never generated by `ssh-keyscan` inside the workflow |
| Variable | `DEPLOY_HOST` | Yes | Production host name or IP address (`[A-Za-z0-9][A-Za-z0-9._:-]*`) |
| Variable | `DEPLOY_USER` | Yes | Dedicated non-root deploy account (`[A-Za-z_][A-Za-z0-9._-]*`) |
| Variable | `DEPLOY_PORT` | No | SSH port, integer 1–65535; defaults to `22` when unset or empty |
| Variable | `DEPLOY_PATH` | Yes | Absolute release-root path on the host (for example `/var/www/focusflow`). Must start with `/`, must not be `/`, must not contain spaces, `//`, `.` or `..` segments, or characters outside `[A-Za-z0-9._/-]` |
| Variable | `PRODUCTION_URL` | Yes | External HTTPS origin used for smoke checks, for example `https://focusflow.example`. Must be `https://host[:port]` with a valid host and optional port 1–65535, no path, query, fragment, or whitespace; a trailing slash is trimmed |
| Variable | `KEEP_RELEASES` | No | Positive integer retention count; defaults to `5` when unset or empty |

The workflow passes the secrets only to the rollout action step in `deploy` and `rollback`. `verify` never references `secrets.*` or the `production` environment. The rollout script reads credentials only from environment variables, never from command-line arguments, and never enables `set -x` or prints the key or known-hosts contents.

### 5.3 Branch protection

Protect `master` with:

- Require a pull request before merging.
- Require status checks to pass, including the `Verify` job from the `CI/CD` workflow after the first run has reported it.

Pull-request runs can use a read-only `GITHUB_TOKEN`, receive no `production` secrets, and cannot upload artifacts or run deployment jobs.

## 6. Production host prerequisites

All of this is provisioned outside the workflow. The host is a Linux server running OpenSSH server, `bash`, GNU coreutils (`mktemp`, `stat`, `readlink`, `mv`, `ln`, `chmod`, `rm`), and `rsync`. The GitHub-hosted runner supplies `ssh`, `rsync`, and `curl`.

### 6.1 Deploy account and release root

The deploy account is dedicated, non-root, and has no `sudo`. Its write access is limited to the release root; it must not be able to modify Nginx configuration, TLS keys, or unrelated application data.

Example provisioning (run as an administrator on the host):

```bash
sudo useradd --create-home --shell /bin/bash deploy
sudo mkdir -p /var/www/focusflow
sudo chown deploy:deploy /var/www/focusflow
sudo chmod 755 /var/www/focusflow

sudo -u deploy install -d -m 700 /home/deploy/.ssh
# Append the workflow public key to /home/deploy/.ssh/authorized_keys (mode 600).
# Optionally prefix the key with "restrict" to disable pty and forwarding;
# command execution over SSH remains available for the rollout script.
sudo -u deploy touch /home/deploy/.ssh/authorized_keys
sudo chmod 600 /home/deploy/.ssh/authorized_keys
```

Ensure every parent directory of `$DEPLOY_PATH` is traversable by Nginx; the workflow creates `releases/` and `metadata/` with mode `755`, directories within releases with mode `755`, and files with mode `644`.

### 6.2 Host layout

`rollout.sh` manages this layout under `DEPLOY_PATH`:

```text
$DEPLOY_PATH/                                  # owned by deploy, not web-served as a tree
├── releases/
│   └── <40-char-commit-sha>/                  # immutable upload target for one commit
│       ├── index.html
│       ├── features.html
│       ├── pricing.html
│       ├── about.html
│       ├── 404.html
│       ├── robots.txt
│       ├── sitemap.xml
│       └── _next/static/...
├── current -> releases/<40-char-commit-sha>   # relative symlink; served by Nginx
├── metadata/
│   └── <40-char-commit-sha>.json              # latest rollout record for that commit
└── history.log                                 # append-only tab-separated rollout history
```

- Only `current` is exposed through the Nginx web root. `metadata/` and `history.log` are siblings outside the web root, so they are not served. Never point Nginx at `$DEPLOY_PATH` directly.
- `current` must be absent or a symlink whose target is exactly `releases/<40-char-lowercase-sha>`. A regular file or directory named `current`, or a symlink elsewhere, makes the rollout fail before changing anything.
- The script updates `current` by creating a temporary `.current.XXXXXX` symlink in `$DEPLOY_PATH` and renaming it over `current` with `mv -Tf`, so the switch is atomic on the same filesystem.
- Release directories contain the contents of `out/` uploaded with `rsync -rlptz --chmod=D755,F644 --delete`.

### 6.3 SSH key and known-hosts setup

Generate a passphrase-less ed25519 key for the deploy account out of band:

```bash
ssh-keygen -t ed25519 -N "" -C "focusflow-deploy" -f ./focusflow_deploy_key
```

Install the contents of `focusflow_deploy_key.pub` in `/home/deploy/.ssh/authorized_keys` on the host. Store the **private** key text in the `DEPLOY_SSH_PRIVATE_KEY` environment secret.

Pin the host key out of band:

```bash
ssh-keyscan -p "${DEPLOY_PORT:-22}" -t ed25519 "$DEPLOY_HOST" > known_hosts_candidate
ssh-keygen -lf known_hosts_candidate
```

Verify the printed fingerprint against the host console or provider before trusting it. For a non-22 port, `ssh-keyscan -p` writes a `[host]:port` entry; keep that exact host token. Store the verified line(s) in `DEPLOY_KNOWN_HOSTS`.

Every rollout SSH invocation uses a fresh config and disables ambient credentials:

```text
ssh -F /dev/null -i <temporary-key> -p <DEPLOY_PORT>
    -o BatchMode=yes
    -o StrictHostKeyChecking=yes
    -o UserKnownHostsFile=<temporary-known-hosts>
    -o GlobalKnownHostsFile=/dev/null
    -o IdentitiesOnly=yes
    -o IdentityAgent=none
    -o PasswordAuthentication=no
    -o KbdInteractiveAuthentication=no
    -o CheckHostIP=no
    -o ForwardAgent=no
    -o ConnectTimeout=15
    -o ServerAliveInterval=15
    -o ServerAliveCountMax=3
    -o LogLevel=ERROR
```

A changed host key fails before any remote command runs. Temporary key and known-hosts files are created with mode `600` inside a mode `700` directory under `${RUNNER_TEMP:-/tmp}` and removed by an exit trap, including on failure.

## 7. Nginx static-export configuration

Nginx serves the `current` symlink; TLS termination can also be upstream. Example server block (replace the domain, certificate paths, and `DEPLOY_PATH`):

```nginx
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name focusflow.example;

    # Configure certificates with your TLS tooling.
    ssl_certificate     /etc/ssl/focusflow/fullchain.pem;
    ssl_certificate_key /etc/ssl/focusflow/privkey.pem;

    root /var/www/focusflow/current;
    index index.html;

    location = /404.html {
        internal;
        add_header Cache-Control "no-cache" always;
    }

    location /_next/static/ {
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        try_files $uri =404;
    }

    location / {
        add_header Cache-Control "no-cache" always;
        try_files $uri $uri.html $uri/ =404;
    }

    error_page 404 /404.html;
}
```

Notes:

- `try_files $uri $uri.html $uri/ =404;` serves clean URLs: `/` resolves to `index.html`, and `/features`, `/pricing`, and `/about` resolve to the corresponding `.html` files. The export does not use trailing slashes; `/about` is canonical, `/about/` is not mapped.
- `error_page 404 /404.html;` returns the branded static 404 page for unknown paths.
- HTML is served with `Cache-Control: no-cache`, so clients and smoke checks see a new release immediately after the symlink switch. `/_next/static/` is content-hashed and safe to cache as immutable for a year.
- The `root` points at `current`, not a specific release. Replacing the symlink takes effect for new requests without reloading Nginx.
- `robots.txt` and `sitemap.xml` are static files in the export and are served by `location /`.
- Redirect HTTP to HTTPS in a separate server block so `PRODUCTION_URL` (HTTPS) is the only public origin.
- The runner that executes smoke checks must be able to reach `PRODUCTION_URL` over HTTPS with a certificate that `curl` trusts. GitHub-hosted runners use public IP ranges; allow them through firewalls or provide a publicly reachable origin.

If TLS is handled by a load balancer in front of Nginx, keep the same `root`/`try_files` rules on the Nginx origin and set `PRODUCTION_URL` to the external HTTPS origin.

## 8. Rollout behavior

The action accepts:

| Input | Required | Description |
| --- | --- | --- |
| `mode` | Yes | `deploy` or `rollback` |
| `sha` | Yes | Full 40-character lowercase hexadecimal commit SHA |
| `artifact_dir` | Deploy only | Directory containing the downloaded static artifact; must contain the required files, `_next/static/`, and page markers |

Outputs: `outcome`, `previous_release`, `active_release`.

### 8.1 Deploy sequence

1. **Validate locally before SSH.** Checks mode, SHA, required environment variables, port, host/user syntax, path shape, HTTPS origin, retention count, numeric run metadata, required tools, and the artifact (`index.html`, `features.html`, `pricing.html`, `about.html`, `404.html`, `robots.txt`, `sitemap.xml`, `_next/static/`, and the home/features/pricing/about markers). Artifact failures cannot change production.
2. **Prepare SSH material.** Writes the key and known-hosts files with mode `600` in a private temporary directory.
3. **Ensure layout and read current.** Creates `releases/` and `metadata/` if needed, then reads `previous_release` from `current`. Invalid `current` state aborts the run before upload.
4. **Upload.** 
   - If `releases/<sha>` is already complete, it is reused without uploading; this makes retries and redeploys idempotent.
   - If `releases/<sha>` is incomplete and not the active release, only that partial directory is removed and the artifact is uploaded again.
   - If `releases/<sha>` is incomplete and is the active release, the rollout refuses to overwrite it and fails.
   - Upload uses `rsync` into `releases/<sha>/`. On transfer failure, only that new partial directory is removed; `current` is untouched. The run is recorded as `failed` with active release unchanged.
5. **Activate atomically.** Creates a temporary symlink and renames it over `current` with `mv -Tf`. Missing `index.html` or failed activation triggers recovery.
6. **Smoke verify over HTTPS.** Requests `/` and `/pricing` from `PRODUCTION_URL` with `curl`: 5 s connect timeout, 20 s total timeout, up to 3 attempts with a 2 s pause, HTTP 200 required, `Content-Type` starting with `text/html`, and page-specific markers:
   - `/`: `Make room for the work that matters`
   - `/pricing`: `Start free. Pay when the week gets real.`
7. **Prune old releases.** After activation and smoke verification, removes old release directories beyond retention (see §10). If pruning fails, the new release remains active and smoke-verified, but the run records `failed` and exits non-zero.
8. **Record audit data and summary.** Writes `metadata/<sha>.json`, appends `history.log`, writes the GitHub step summary table, and emits action outputs `outcome`, `previous_release`, and `active_release`.

Example summary table:

| Field | Value |
| --- | --- |
| Mode | `deploy` |
| Requested release | `a1b2...` |
| Previous active release | `9f8e...` (or `none`) |
| Active release after run | `a1b2...` |
| Outcome | **deployed** |
| Workflow run | `[run id](https://github.com/<owner>/<repo>/actions/runs/<id>)` |
| Actor | `octocat` |
| Note | Short reason or recovery detail |

### 8.2 Automatic rollback on failure

If activation or smoke verification fails:

- **A previous release exists:** the script atomically switches `current` back to the previous release, smoke checks it where possible, records metadata/history, and exits non-zero.
  - If the restored release passes smoke, `outcome` is `rolled_back_after_failed_deploy` (or `rolled_back_after_failed_rollback` when the failed run was itself a manual rollback).
  - If the restored release also fails smoke, `outcome` is `failed`; the note records that the previous release was restored but its smoke check failed.
  - If restoring the previous release fails, `active_release` is recorded as `unknown` and `outcome` is `failed`.
- **No previous release exists (first deployment):** the script clears `current` so no failed release stays active, records `failed`, and exits non-zero.
- **Upload failure:** `current` is untouched, the partial new directory is removed, metadata/history record `failed` with the previous active release.

The workflow job still fails whenever a rollout fails, including after a successful automatic restore, so the failure is visible and the summary/step outputs show both the requested and restored SHAs.

### 8.3 Manual rollback

1. Go to **Actions → CI/CD → Run workflow**.
2. Select the **`master`** branch.
3. Enter `rollback_to` as the full 40-character lowercase commit SHA of a release still present in `$DEPLOY_PATH/releases/`.
4. Wait for the `production` environment approval. The `Roll back production` job validates the input, then runs the rollout action in `rollback` mode.

The script requires `releases/<sha>/index.html` before changing anything, reuses the same atomic switch and smoke checks as deploy, records `mode: "rollback"` with `outcome: "rolled_back"` on success, and does not download an artifact, build, or prune releases. Unknown targets (no `releases/<sha>/index.html`) and malformed inputs fail without changing `current`; valid-dispatch unknown targets do not write host metadata. A target with `index.html` that fails activation or smoke restores the release that was active before the rollback and is recorded as `rolled_back_after_failed_rollback` or `failed` as described above.

Rollback can restore any release directory that still exists on the host, including releases older than the current retention count if they were kept for some reason. Once pruned, a release must be rebuilt and redeployed through a normal `master` workflow.

## 9. Host metadata and history

`$DEPLOY_PATH/metadata/<sha>.json` (mode `644`, replaced atomically) contains:

```json
{
  "commit_sha": "<40-char sha>",
  "active_release": "<sha or empty>",
  "previous_release": "<sha or empty>",
  "mode": "deploy",
  "outcome": "deployed",
  "workflow_run": "1234567890",
  "workflow_run_attempt": "1",
  "actor": "octocat",
  "timestamp": "2026-12-24T12:00:00Z",
  "note": "Release <sha> was activated and passed smoke verification."
}
```

`$DEPLOY_PATH/history.log` is tab-separated with columns:

```text
timestamp  mode  sha  outcome  previous  active  run_id  actor
```

| Outcome | Meaning |
| --- | --- |
| `deployed` | Deploy activated, passed smoke checks, pruned successfully, and metadata was recorded |
| `rolled_back` | Manual rollback activated, passed smoke checks, and metadata was recorded |
| `rolled_back_after_failed_deploy` | Deploy failed activation or smoke; previous release was restored and passed smoke |
| `rolled_back_after_failed_rollback` | Manual rollback failed activation or smoke; the prior active release was restored and passed smoke |
| `failed` | Upload failure, failed rollout without a previous release, failed restore or restore smoke check, prune/metadata failure, or an aborted run (for example invalid input or unexpected host state). The workflow summary or stderr explains which |

Metadata on the host is written on a best-effort basis during failure paths; the workflow summary and job logs are always the primary failure record. Validation failures and unknown rollback targets do not write host metadata. An unexpected error before host inspection (for example a malformed `current` symlink) produces a fallback summary with outcome `failed` and note “Rollout stopped before completion; see the workflow logs.”

The step summary and action outputs are written for successful deploys, upload failures, automatic rollbacks, failed restores, manual rollbacks, and validation/host-state errors after mode is known. Outputs are `outcome`, `previous_release`, and `active_release`. Secret values are never included in commands, summary tables, history, metadata, stdout, or stderr.

## 10. Release retention

- Retention runs only after a successful deploy activation and smoke check. Rollbacks and failed deploys do not prune.
- `KEEP_RELEASES` (default `5`) sets the maximum number of release directories to retain.
- The active release and the release that was active before this deploy (`previous_release`) are always kept. The script counts those protected releases first, then keeps the newest remaining releases until the total reaches `KEEP_RELEASES`, and removes the rest.
- Therefore retention keeps at most `KEEP_RELEASES` releases when possible. If `KEEP_RELEASES` is `1` and a previous release exists, both the active and previous releases are kept (two directories), because neither may be pruned.
- Only directories directly under `releases/` named as 40 lowercase hex characters are considered; other files and directories are ignored.
- Release directories are ordered by directory modification time (newest first, then SHA for ties).

## 11. Key rotation and credential changes

### 11.1 Rotate the deploy SSH key

1. Generate a new passphrase-less ed25519 key out of band; label it with a date or purpose.
2. Append the new public key to `/home/deploy/.ssh/authorized_keys` on the host, leaving the old key in place temporarily.
3. Update `DEPLOY_SSH_PRIVATE_KEY` in the `production` environment secret to the new private key.
4. Run a deployment or manual rollback rehearsal and confirm the step summary and smoke checks pass.
5. Remove the old public key line from `authorized_keys` on the host.
6. Delete local copies of the old private key and confirm the old secret value is no longer referenced.

If a private key is exposed, skip the overlap: remove its public key from the host immediately, replace the environment secret, inspect `metadata/`, `history.log`, and host SSH/auth logs for unexpected activity, and review release contents and file ownership.

### 11.2 Rotate the pinned host key

1. Obtain the new host public key and fingerprint directly from the host console or provider.
2. Update `DEPLOY_KNOWN_HOSTS` in the `production` environment secret. Keep `[host]:port` formatting when `DEPLOY_PORT` is not 22.
3. Run a rollout; the first SSH step fails before any remote command if the key does not match.

Never switch the workflow to `ssh-keyscan` at deploy time or disable host-key checking. `StrictHostKeyChecking=yes` is intentional.

### 11.3 Change host or release settings

Update `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PORT`, `DEPLOY_PATH`, `PRODUCTION_URL`, or `KEEP_RELEASES` in the `production` environment variables, then run a deployment or rollback. `PRODUCTION_URL` must remain an HTTPS origin only.

## 12. Troubleshooting

| Symptom | Likely cause | Action |
| --- | --- | --- |
| `Deploy production` stays waiting with “Review pending” | Required reviewers on `production` have not approved | An authorized reviewer approves the deployment in the Actions UI; no rollout command has run yet |
| Workflow dispatch from a branch other than `master` did nothing | `rollback` job condition requires `refs/heads/master`; all jobs are skipped | Dispatch again from `master` |
| Rollback fails with `rollback target ... does not exist on the host` | No `releases/<sha>/index.html` exists; SHA was mistyped, pruned, or never deployed | Check `ls $DEPLOY_PATH/releases` and metadata on the host; use a retained SHA or redeploy the commit through `master` |
| `rollback_to must be a 40-character lowercase commit SHA` | Input was short, uppercase, or malformed | Use the full lowercase commit SHA |
| SSH fails with host key verification error before any `==>` output | `DEPLOY_KNOWN_HOSTS` is missing, stale, or uses the bare host when SSH uses a non-22 port | Re-capture the key out of band, verify its fingerprint, and store the `[host]:port` entry |
| `Permission denied (publickey)` | `DEPLOY_USER` or key/secret mismatch, public key not installed, or private key has a passphrase | Check the deploy account, `authorized_keys`, and secret value; use a passphrase-less key |
| `DEPLOY_PATH ...` validation error | Relative path, filesystem root, spaces or unsupported characters, or a `.`/`..`/empty segment | Use an absolute path such as `/var/www/focusflow` |
| `PRODUCTION_URL ...` validation error | Not HTTPS, has a path/query/fragment, or invalid host/port | Use an origin such as `https://focusflow.example` |
| Artifact download step fails | The run was not a `push` to `master`, the artifact expired (7-day retention), or the name does not match the commit | Re-run the full workflow from a `master` commit; PR runs never upload artifacts |
| Smoke check fails after activation | `PRODUCTION_URL` unreachable from the runner, TLS/DNS/firewall issue, Nginx not pointing at `$DEPLOY_PATH/current`, missing `try_files`/404 rules, or wrong build | The script automatically restores the previous release if one exists; inspect the summary/metadata and stderr, fix the host or config, and re-run. The first deployment clears `current` on smoke failure |
| `current exists but is not a symlink` / malformed `current` symlink | Host state was changed manually or is not initialized as documented | Inspect `$DEPLOY_PATH/current` on the host; the rollout made no change. Restore a valid `releases/<sha>` symlink or remove the stray entry before retrying |
| `deploy` fails with `Artifact upload failed` and the same SHA still exists as a partial directory | A previous upload failed or host state is incomplete and the directory is not the active release | Re-run; the script removes and re-uploads the partial non-active directory. If the partial directory is active, fix the host state manually; the script refuses to overwrite a live release |
| Run records `failed` with “pruning old releases failed” | The new release is active and smoke-verified, but housekeeping failed (permissions, disk, host error) | Fix the host issue; the next successful deploy prunes again. No automatic rollback occurs for prune failure |
| Run records `failed` after “recording deployment metadata failed” | Release is active and verified, but writing `metadata/` or `history.log` failed | Check permissions and free space on `$DEPLOY_PATH`; confirm the live release and summary |
| A second production run is queued | `production-deploy` concurrency allows one running production activation at a time | Wait for the current run to finish; a newer pending run supersedes an older pending one |
| Local `npm ci` prints an `EBADENGINE` warning | Local Node is older than `.nvmrc` / `engines.node >=24.0.0` | Switch to Node 24 (`nvm use`, `fnm use`, or equivalent) before installing |

## 13. Verification status and first-rollout checklist

Implemented and verified locally on 2026-12-24:

- `npm ci`, `npm run lint`, `npm run typecheck`, and `npm run build` succeed; `out/` contains every expected static file and the smoke markers.
- Workflow and action YAML parse; every remote action is an official action pinned to a full commit SHA; no `pull_request_target` or write permission exists; deployment secrets appear only in the environment-gated rollout steps.
- `bash -n .github/actions/rollout/rollout.sh` passes.
- The rollout script was exercised in WSL with a real `rsync`, pinned SSH option checks, and a local HTTPS server for success, upload failure, targeted and persistent smoke failures, automatic restore, first-deploy failure, manual rollback, unknown/incomplete/malformed targets, redeploy reuse, partial-release handling, retention limits, and unexpected host state. No secret test values appeared in logs, summaries, outputs, or SSH arguments.

Still required before treating production as verified (blocked until the repository is pushed and a host exists):

- Push the repository and configure the `production` environment, variables/secrets, and branch protection from §5.
- Provision the deploy user, SSH key, pinned host key, release root, Nginx, and TLS from §6–§7.
- Run the first `master` deployment with approval. Confirm the `Verify` and `Deploy production` jobs, step summary, `/`, `/features`, `/pricing`, `/about`, `/robots.txt`, `/sitemap.xml`, and a 404 response over HTTPS.
- Rehearse a manual rollback to a recorded earlier release and confirm the active symlink, smoke checks, metadata/history, and summary. Then confirm rollback retention behavior and key rotation in the real environment.

Until those steps are complete, the workflow files and runbook are reviewed and locally tested, but no real SSH connection, Nginx rollout, GitHub approval flow, or production rollback has been executed.
