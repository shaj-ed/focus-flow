#!/usr/bin/env bash
# Deploy or roll back a prebuilt static release on a self-managed host.
# Host details and credentials are read from environment variables only.
#
# Required environment variables:
#   ROLLOUT_MODE, ROLLOUT_SHA, ROLLOUT_ARTIFACT_DIR (deploy mode only)
#   DEPLOY_SSH_PRIVATE_KEY, DEPLOY_KNOWN_HOSTS, DEPLOY_HOST, DEPLOY_USER
#   DEPLOY_PATH, PRODUCTION_URL
# Optional: DEPLOY_PORT (default 22), KEEP_RELEASES (default 5)
# GitHub-provided: GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT, GITHUB_ACTOR,
#                  GITHUB_STEP_SUMMARY, GITHUB_OUTPUT

readonly MODE_DEPLOY="deploy"
readonly MODE_ROLLBACK="rollback"
readonly HOME_MARKER="Make room for the work that matters"
readonly FEATURES_MARKER="Plan the hours. Protect the block. Review the week."
readonly PRICING_MARKER="Start free. Pay when the week gets real."
readonly ABOUT_MARKER="A work tool should return more attention than it takes."
readonly REQUIRED_STATIC_FILES=(
  index.html
  features.html
  pricing.html
  about.html
  404.html
  robots.txt
  sitemap.xml
)

MODE=""
TARGET_SHA=""
PREVIOUS_RELEASE=""
ACTIVE_RELEASE=""
OUTCOME=""
SUMMARY_NOTE=""
SUMMARY_WRITTEN=0
WORKDIR=""
SSH_OPTS=()
RSYNC_SSH=""

die() {
  echo "Error: $*" >&2
  exit 1
}

log() {
  echo "==> $*"
}

require_env() {
  local name=$1
  if [[ -z "${!name:-}" ]]; then
    die "Required environment variable ${name} is not set."
  fi
}

validate_sha() {
  local sha=$1
  [[ "$sha" =~ ^[0-9a-f]{40}$ ]] || die "Release SHA must be 40 lowercase hexadecimal characters."
}

validate_artifact() {
  local dir=$1
  [[ -d "$dir" ]] || die "Static artifact directory does not exist: ${dir}"

  local file
  for file in "${REQUIRED_STATIC_FILES[@]}"; do
    [[ -f "${dir}/${file}" ]] || die "Static artifact is missing ${file}."
  done
  [[ -d "${dir}/_next/static" ]] || die "Static artifact is missing _next/static/."

  grep -Fq -- "$HOME_MARKER" "${dir}/index.html" ||
    die "Static artifact index.html is missing the expected home page marker."
  grep -Fq -- "$FEATURES_MARKER" "${dir}/features.html" ||
    die "Static artifact features.html is missing the expected features page marker."
  grep -Fq -- "$PRICING_MARKER" "${dir}/pricing.html" ||
    die "Static artifact pricing.html is missing the expected pricing page marker."
  grep -Fq -- "$ABOUT_MARKER" "${dir}/about.html" ||
    die "Static artifact about.html is missing the expected about page marker."
}

validate_config() {
  MODE="${ROLLOUT_MODE:-}"
  TARGET_SHA="${ROLLOUT_SHA:-}"

  case "$MODE" in
    "$MODE_DEPLOY" | "$MODE_ROLLBACK") ;;
    *) die "ROLLOUT_MODE must be 'deploy' or 'rollback'." ;;
  esac
  validate_sha "$TARGET_SHA"

  require_env DEPLOY_SSH_PRIVATE_KEY
  require_env DEPLOY_KNOWN_HOSTS
  require_env DEPLOY_HOST
  require_env DEPLOY_USER
  require_env DEPLOY_PATH
  require_env PRODUCTION_URL
  require_env GITHUB_RUN_ID
  require_env GITHUB_ACTOR

  DEPLOY_PORT="${DEPLOY_PORT:-22}"
  [[ "$DEPLOY_PORT" =~ ^[1-9][0-9]{0,4}$ ]] || die "DEPLOY_PORT must be an integer between 1 and 65535."
  ((DEPLOY_PORT <= 65535)) || die "DEPLOY_PORT must be an integer between 1 and 65535."

  [[ "$DEPLOY_HOST" =~ ^[A-Za-z0-9][A-Za-z0-9._:-]*$ ]] ||
    die "DEPLOY_HOST contains unsupported characters."
  [[ "$DEPLOY_USER" =~ ^[A-Za-z_][A-Za-z0-9._-]*$ ]] ||
    die "DEPLOY_USER contains unsupported characters."

  while [[ "$DEPLOY_PATH" == */ && "$DEPLOY_PATH" != "/" ]]; do
    DEPLOY_PATH="${DEPLOY_PATH%/}"
  done
  [[ "$DEPLOY_PATH" == /* ]] || die "DEPLOY_PATH must be an absolute path."
  [[ "$DEPLOY_PATH" != "/" ]] || die "DEPLOY_PATH must not be the filesystem root."
  [[ "$DEPLOY_PATH" =~ ^/[A-Za-z0-9._/-]+$ ]] ||
    die "DEPLOY_PATH contains unsupported characters."
  [[ "/${DEPLOY_PATH}/" != *"/../"* && "/${DEPLOY_PATH}/" != *"/./"* && "$DEPLOY_PATH" != *"//"* ]] ||
    die "DEPLOY_PATH must not contain relative or empty path segments."

  while [[ "$PRODUCTION_URL" == */ ]]; do
    PRODUCTION_URL="${PRODUCTION_URL%/}"
  done
  [[ "$PRODUCTION_URL" == https://* ]] || die "PRODUCTION_URL must use https://."
  local url_authority="${PRODUCTION_URL#https://}"
  [[ "$url_authority" != */* ]] || die "PRODUCTION_URL must be an origin without a path."
  [[ "$url_authority" =~ ^(\[[0-9A-Fa-f:]+\]|[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?)(:([0-9]{1,5}))?$ ]] ||
    die "PRODUCTION_URL must have a valid host and optional port."
  if [[ -n "${BASH_REMATCH[4]:-}" ]]; then
    ((BASH_REMATCH[4] >= 1 && BASH_REMATCH[4] <= 65535)) ||
      die "PRODUCTION_URL port must be between 1 and 65535."
  fi

  KEEP_RELEASES="${KEEP_RELEASES:-5}"
  [[ "$KEEP_RELEASES" =~ ^[1-9][0-9]*$ ]] || die "KEEP_RELEASES must be a positive integer."

  [[ "$GITHUB_RUN_ID" =~ ^[0-9]+$ ]] || die "GITHUB_RUN_ID must be numeric."
  GITHUB_RUN_ATTEMPT="${GITHUB_RUN_ATTEMPT:-1}"
  [[ "$GITHUB_RUN_ATTEMPT" =~ ^[0-9]+$ ]] || die "GITHUB_RUN_ATTEMPT must be numeric."
  [[ "$GITHUB_ACTOR" =~ ^[A-Za-z0-9._-]+(\[bot\])?$ ]] || die "GITHUB_ACTOR contains unsupported characters."

  if [[ "$MODE" == "$MODE_DEPLOY" ]]; then
    ROLLOUT_ARTIFACT_DIR="${ROLLOUT_ARTIFACT_DIR:-}"
    [[ -n "$ROLLOUT_ARTIFACT_DIR" ]] || die "ROLLOUT_ARTIFACT_DIR is required in deploy mode."
    validate_artifact "$ROLLOUT_ARTIFACT_DIR"
  fi

  local tool
  for tool in ssh curl mktemp date; do
    command -v "$tool" >/dev/null 2>&1 || die "Required command '${tool}' is not installed."
  done
  if [[ "$MODE" == "$MODE_DEPLOY" ]]; then
    command -v rsync >/dev/null 2>&1 || die "Required command 'rsync' is not installed."
  fi
}

prepare_workdir() {
  WORKDIR=$(mktemp -d "${RUNNER_TEMP:-/tmp}/focusflow-rollout.XXXXXX")
  chmod 700 "$WORKDIR"
}

cleanup() {
  if [[ -n "$WORKDIR" && -d "$WORKDIR" ]]; then
    rm -rf -- "$WORKDIR"
  fi
}

prepare_ssh() {
  local key_file="${WORKDIR}/deploy_key"
  local known_hosts="${WORKDIR}/known_hosts"

  printf '%s\n' "$DEPLOY_SSH_PRIVATE_KEY" >"$key_file"
  chmod 600 "$key_file"
  printf '%s\n' "$DEPLOY_KNOWN_HOSTS" >"$known_hosts"
  chmod 600 "$known_hosts"

  SSH_OPTS=(
    -F /dev/null
    -i "$key_file"
    -o BatchMode=yes
    -o StrictHostKeyChecking=yes
    -o UserKnownHostsFile="$known_hosts"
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
    -p "$DEPLOY_PORT"
  )

  local quoted_key quoted_known
  quoted_key=$(printf '%q' "$key_file")
  quoted_known=$(printf '%q' "$known_hosts")
  RSYNC_SSH="ssh -F /dev/null -i ${quoted_key} -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=${quoted_known} -o GlobalKnownHostsFile=/dev/null -o IdentitiesOnly=yes -o IdentityAgent=none -o PasswordAuthentication=no -o KbdInteractiveAuthentication=no -o CheckHostIP=no -o ForwardAgent=no -o ConnectTimeout=15 -o ServerAliveInterval=15 -o ServerAliveCountMax=3 -o LogLevel=ERROR -p ${DEPLOY_PORT}"
}

remote_bash() {
  ssh "${SSH_OPTS[@]}" "${DEPLOY_USER}@${DEPLOY_HOST}" bash -s -- "$@"
}

ensure_host_layout() {
  remote_bash "$DEPLOY_PATH" <<'REMOTE'
set -euo pipefail
umask 022
root=$1
[[ "$root" == /* ]] || { echo "Release root must be absolute." >&2; exit 1; }
mkdir -p -- "$root/releases" "$root/metadata"
REMOTE
}

get_current_release() {
  remote_bash "$DEPLOY_PATH" <<'REMOTE'
set -euo pipefail
root=$1
current="$root/current"
if [[ -L "$current" ]]; then
  target=$(readlink "$current")
  case "$target" in
    releases/*) sha=${target#releases/} ;;
    *) echo "current symlink must point to releases/<sha>." >&2; exit 1 ;;
  esac
  [[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "current symlink has a malformed release SHA." >&2; exit 1; }
  printf '%s\n' "$sha"
elif [[ -e "$current" ]]; then
  echo "current exists but is not a symlink." >&2
  exit 1
fi
REMOTE
}

release_is_complete() {
  local sha=$1
  remote_bash "$DEPLOY_PATH" "$sha" <<'REMOTE'
set -euo pipefail
root=$1
sha=$2
dir="$root/releases/$sha"
for file in index.html features.html pricing.html about.html 404.html robots.txt sitemap.xml; do
  [[ -f "$dir/$file" ]] || exit 1
done
[[ -d "$dir/_next/static" ]] || exit 1
REMOTE
}

release_has_index() {
  local sha=$1
  remote_bash "$DEPLOY_PATH" "$sha" <<'REMOTE'
set -euo pipefail
root=$1
sha=$2
[[ -f "$root/releases/$sha/index.html" ]]
REMOTE
}

release_dir_exists() {
  local sha=$1
  remote_bash "$DEPLOY_PATH" "$sha" <<'REMOTE'
set -euo pipefail
root=$1
sha=$2
[[ -e "$root/releases/$sha" ]]
REMOTE
}

ensure_remote_release_dir() {
  local sha=$1
  remote_bash "$DEPLOY_PATH" "$sha" <<'REMOTE'
set -euo pipefail
umask 022
root=$1
sha=$2
mkdir -p -- "$root/releases/$sha"
REMOTE
}

remove_release() {
  local sha=$1
  remote_bash "$DEPLOY_PATH" "$sha" <<'REMOTE'
set -euo pipefail
root=$1
sha=$2
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "Invalid release SHA." >&2; exit 1; }
rm -rf -- "$root/releases/$sha"
REMOTE
}

upload_release() {
  local sha=$1

  if release_is_complete "$sha"; then
    log "Release ${sha} already exists on the host; reusing it without re-uploading."
    return 0
  fi

  if release_dir_exists "$sha"; then
    if [[ "$sha" == "$PREVIOUS_RELEASE" ]]; then
      echo "Error: active release ${sha} is incomplete on the host; refusing to overwrite it." >&2
      return 1
    fi
    log "Removing incomplete release directory for ${sha} before upload."
    remove_release "$sha"
  fi

  if ! ensure_remote_release_dir "$sha"; then
    echo "Error: could not create the release directory for ${sha}." >&2
    return 1
  fi

  if ! rsync -rlptz --chmod=D755,F644 --delete -e "$RSYNC_SSH" -- \
    "${ROLLOUT_ARTIFACT_DIR}/" \
    "${DEPLOY_USER}@${DEPLOY_HOST}:${DEPLOY_PATH}/releases/${sha}/"; then
    echo "Error: artifact upload failed for ${sha}; removing the partial release directory." >&2
    remove_release "$sha" || true
    return 1
  fi

  if ! release_is_complete "$sha"; then
    echo "Error: uploaded release ${sha} is incomplete; removing it." >&2
    remove_release "$sha" || true
    return 1
  fi

  log "Uploaded static artifact to releases/${sha}."
}

activate_release() {
  local sha=$1
  remote_bash "$DEPLOY_PATH" "$sha" <<'REMOTE'
set -euo pipefail
root=$1
sha=$2
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "Invalid release SHA." >&2; exit 1; }
[[ -f "$root/releases/$sha/index.html" ]] || { echo "Release ${sha} has no index.html." >&2; exit 1; }

tmp=$(mktemp -u "$root/.current.XXXXXX")
trap 'rm -f -- "$tmp"' EXIT
ln -s "releases/${sha}" "$tmp"
mv -Tf -- "$tmp" "$root/current"
[[ "$(readlink "$root/current")" == "releases/${sha}" ]] || { echo "Active release verification failed." >&2; exit 1; }
trap - EXIT
REMOTE
}

clear_current() {
  remote_bash "$DEPLOY_PATH" <<'REMOTE'
set -euo pipefail
root=$1
if [[ -L "$root/current" ]]; then
  rm -f -- "$root/current"
elif [[ -e "$root/current" ]]; then
  echo "current is not a symlink; refusing to remove it." >&2
  exit 1
fi
REMOTE
}

smoke_expect() {
  local path=$1
  local marker=$2
  local url="${PRODUCTION_URL}${path}"
  local attempt=1
  local max_attempts=3
  local body="${WORKDIR}/smoke-body"
  local error_file="${WORKDIR}/smoke-error"
  local curl_rc status meta content_type

  while ((attempt <= max_attempts)); do
    curl_rc=0
    meta=$(curl --silent --show-error --connect-timeout 5 --max-time 20 \
      --header 'Cache-Control: no-cache' \
      --output "$body" --write-out '%{http_code}\t%{content_type}' \
      "$url" 2>"$error_file") || curl_rc=$?

    if [[ $curl_rc -eq 0 ]]; then
      status=${meta%%$'\t'*}
      content_type=${meta#*$'\t'}
      if [[ "$status" == "200" && "${content_type,,}" == text/html* ]] && grep -Fq -- "$marker" "$body"; then
        log "Smoke check passed for ${path} (HTTP 200, text/html, expected content)."
        return 0
      fi
      echo "Smoke check attempt ${attempt}/${max_attempts} for ${path} failed: HTTP ${status:-unknown}, content-type '${content_type:-unknown}', or missing page marker." >&2
    else
      echo "Smoke check attempt ${attempt}/${max_attempts} for ${path} failed: curl exited with ${curl_rc}." >&2
    fi

    if ((attempt < max_attempts)); then
      sleep 2
    fi
    attempt=$((attempt + 1))
  done

  echo "Error: smoke check failed for ${url} after ${max_attempts} attempts." >&2
  return 1
}

smoke_check() {
  smoke_expect "/" "$HOME_MARKER" || return 1
  smoke_expect "/pricing" "$PRICING_MARKER" || return 1
}

record_metadata() {
  local sha=$1
  local active=$2
  local previous=$3
  local mode=$4
  local outcome=$5
  local note=$6
  local timestamp
  timestamp=$(date -u +%Y-%m-%dT%H:%M:%SZ)

  remote_bash "$DEPLOY_PATH" "$sha" "$active" "$previous" "$mode" "$outcome" \
    "$GITHUB_RUN_ID" "${GITHUB_RUN_ATTEMPT:-1}" "$GITHUB_ACTOR" "$timestamp" "$note" <<'REMOTE'
set -euo pipefail
umask 022
root=$1
sha=$2
active=$3
previous=$4
mode=$5
outcome=$6
run_id=$7
run_attempt=$8
actor=$9
timestamp=${10}
note=${11}
json_note=${note//\\/\\\\}
json_note=${json_note//\"/\\\"}

mkdir -p -- "$root/metadata"
json_path="$root/metadata/$sha.json"
tmp=$(mktemp "$root/metadata/.${sha}.XXXXXX")
trap 'rm -f -- "$tmp"' EXIT

cat >"$tmp" <<JSON
{
  "commit_sha": "$sha",
  "active_release": "$active",
  "previous_release": "$previous",
  "mode": "$mode",
  "outcome": "$outcome",
  "workflow_run": "$run_id",
  "workflow_run_attempt": "$run_attempt",
  "actor": "$actor",
  "timestamp": "$timestamp",
  "note": "$json_note"
}
JSON

mv -f -- "$tmp" "$json_path"
trap - EXIT
printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' \
  "$timestamp" "$mode" "$sha" "$outcome" "$previous" "$active" "$run_id" "$actor" \
  >>"$root/history.log"
chmod 644 -- "$json_path" "$root/history.log" 2>/dev/null || true
REMOTE
}

prune_releases() {
  local active=$1
  local previous=${2:-}
  remote_bash "$DEPLOY_PATH" "$active" "$previous" "$KEEP_RELEASES" <<'REMOTE'
set -euo pipefail
umask 022
root=$1
active=$2
previous=$3
keep=$4
[[ "$keep" =~ ^[1-9][0-9]*$ ]] || { echo "Invalid retention count." >&2; exit 1; }
releases="$root/releases"
[[ -d "$releases" ]] || exit 0

list=$(mktemp "${TMPDIR:-/tmp}/focusflow-prune.XXXXXX")
trap 'rm -f -- "$list"' EXIT

for dir in "$releases"/*; do
  [[ -d "$dir" ]] || continue
  name=${dir##*/}
  [[ "$name" =~ ^[0-9a-f]{40}$ ]] || continue
  mtime=$(stat -c '%Y' "$dir")
  printf '%s %s\n' "$mtime" "$name" >>"$list"
done

protected=0
if [[ -n "$active" ]]; then
  protected=$((protected + 1))
fi
if [[ -n "$previous" && "$previous" != "$active" ]]; then
  protected=$((protected + 1))
fi

kept=$protected
while read -r mtime name; do
  [[ -n "${name:-}" ]] || continue
  if [[ "$name" == "$active" || "$name" == "$previous" ]]; then
    continue
  fi
  if ((kept < keep)); then
    kept=$((kept + 1))
  else
    rm -rf -- "$releases/$name"
    echo "Pruned old release ${name}."
  fi
done < <(sort -k1,1nr -k2,2 "$list")
REMOTE
}

write_summary() {
  if [[ "$SUMMARY_WRITTEN" -eq 1 ]]; then
    return 0
  fi
  SUMMARY_WRITTEN=1
  if [[ -z "${GITHUB_STEP_SUMMARY:-}" ]]; then
    return 0
  fi

  local run_url=""
  if [[ -n "${GITHUB_SERVER_URL:-}" && -n "${GITHUB_REPOSITORY:-}" && -n "${GITHUB_RUN_ID:-}" ]]; then
    run_url="${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}"
  fi

  {
    echo "## Production rollout"
    echo ""
    echo "| Field | Value |"
    echo "| --- | --- |"
    echo "| Mode | \`${MODE:-unknown}\` |"
    echo "| Requested release | \`${TARGET_SHA:-unknown}\` |"
    echo "| Previous active release | \`${PREVIOUS_RELEASE:-none}\` |"
    echo "| Active release after run | \`${ACTIVE_RELEASE:-none}\` |"
    echo "| Outcome | **${OUTCOME:-failed}** |"
    if [[ -n "$run_url" ]]; then
      echo "| Workflow run | [${GITHUB_RUN_ID}](${run_url}) |"
    else
      echo "| Workflow run | ${GITHUB_RUN_ID:-unknown} |"
    fi
    echo "| Actor | \`${GITHUB_ACTOR:-unknown}\` |"
    echo "| Note | ${SUMMARY_NOTE:-} |"
    echo ""
  } >>"$GITHUB_STEP_SUMMARY"
}

write_outputs() {
  if [[ -z "${GITHUB_OUTPUT:-}" ]]; then
    return 0
  fi
  {
    echo "outcome=${OUTCOME:-failed}"
    echo "previous_release=${PREVIOUS_RELEASE:-}"
    echo "active_release=${ACTIVE_RELEASE:-}"
  } >>"$GITHUB_OUTPUT"
}

handle_failure() {
  local reason=$1
  echo "Error: release ${TARGET_SHA} failed ${reason}." >&2

  if [[ -n "$PREVIOUS_RELEASE" ]]; then
    echo "Restoring previous release ${PREVIOUS_RELEASE}." >&2
    if activate_release "$PREVIOUS_RELEASE"; then
      ACTIVE_RELEASE="$PREVIOUS_RELEASE"
      if smoke_check; then
        if [[ "$MODE" == "$MODE_DEPLOY" ]]; then
          OUTCOME="rolled_back_after_failed_deploy"
        else
          OUTCOME="rolled_back_after_failed_rollback"
        fi
        SUMMARY_NOTE="Release ${TARGET_SHA} failed ${reason}; previous release ${PREVIOUS_RELEASE} was restored and passed smoke verification."
      else
        OUTCOME="failed"
        SUMMARY_NOTE="Release ${TARGET_SHA} failed ${reason}; previous release ${PREVIOUS_RELEASE} was restored but its smoke check failed."
      fi
    else
      ACTIVE_RELEASE="unknown"
      OUTCOME="failed"
      SUMMARY_NOTE="Release ${TARGET_SHA} failed ${reason}; restoring previous release ${PREVIOUS_RELEASE} failed."
    fi
  else
    if clear_current; then
      ACTIVE_RELEASE=""
      SUMMARY_NOTE="Release ${TARGET_SHA} failed ${reason}; no previous release existed and current was cleared."
      echo "Error: release ${TARGET_SHA} failed ${reason}; no previous release existed and current was cleared." >&2
    else
      ACTIVE_RELEASE="unknown"
      SUMMARY_NOTE="Release ${TARGET_SHA} failed ${reason}; no previous release existed and clearing current failed."
      echo "Error: release ${TARGET_SHA} failed ${reason}; no previous release existed and clearing current failed." >&2
    fi
    OUTCOME="failed"
  fi

  if ! record_metadata "$TARGET_SHA" "$ACTIVE_RELEASE" "$PREVIOUS_RELEASE" "$MODE" "$OUTCOME" "$SUMMARY_NOTE"; then
    echo "Warning: could not record failure metadata on the host." >&2
  fi
  write_outputs
  write_summary
  exit 1
}

on_exit() {
  local rc=$?
  trap - EXIT
  if [[ $rc -ne 0 && "$SUMMARY_WRITTEN" -eq 0 && -n "$MODE" ]]; then
    OUTCOME="${OUTCOME:-failed}"
    SUMMARY_NOTE="${SUMMARY_NOTE:-Rollout stopped before completion; see the workflow logs.}"
    write_outputs || true
    write_summary || true
  fi
  cleanup || true
  exit "$rc"
}

main() {
  set -euo pipefail
  umask 077
  trap on_exit EXIT

  validate_config
  prepare_workdir
  prepare_ssh

  log "Starting ${MODE} for release ${TARGET_SHA}."
  ensure_host_layout
  PREVIOUS_RELEASE=$(get_current_release)
  log "Previous active release: ${PREVIOUS_RELEASE:-none}"

  if [[ "$MODE" == "$MODE_DEPLOY" ]]; then
    if ! upload_release "$TARGET_SHA"; then
      OUTCOME="failed"
      ACTIVE_RELEASE="$PREVIOUS_RELEASE"
      SUMMARY_NOTE="Artifact upload failed; the active release was not changed."
      if ! record_metadata "$TARGET_SHA" "$ACTIVE_RELEASE" "$PREVIOUS_RELEASE" "$MODE" "$OUTCOME" "$SUMMARY_NOTE"; then
        echo "Warning: could not record failure metadata on the host." >&2
      fi
      write_outputs
      write_summary
      exit 1
    fi

    if ! activate_release "$TARGET_SHA"; then
      handle_failure "activation"
    fi
    if ! smoke_check; then
      handle_failure "smoke verification"
    fi

    ACTIVE_RELEASE="$TARGET_SHA"
    if ! prune_releases "$TARGET_SHA" "$PREVIOUS_RELEASE"; then
      OUTCOME="failed"
      SUMMARY_NOTE="Release ${TARGET_SHA} was activated and smoke-verified, but pruning old releases failed."
      if ! record_metadata "$TARGET_SHA" "$ACTIVE_RELEASE" "$PREVIOUS_RELEASE" "$MODE" "$OUTCOME" "$SUMMARY_NOTE"; then
        echo "Warning: could not record failure metadata on the host." >&2
      fi
      write_outputs
      write_summary
      exit 1
    fi

    OUTCOME="deployed"
    SUMMARY_NOTE="Release ${TARGET_SHA} was activated and passed smoke verification."
    if ! record_metadata "$TARGET_SHA" "$ACTIVE_RELEASE" "$PREVIOUS_RELEASE" "$MODE" "$OUTCOME" "$SUMMARY_NOTE"; then
      OUTCOME="failed"
      SUMMARY_NOTE="Release ${TARGET_SHA} was activated and smoke-verified, but recording deployment metadata failed."
      write_outputs
      write_summary
      exit 1
    fi

    write_outputs
    write_summary
    log "Deployment of ${TARGET_SHA} succeeded."
    exit 0
  fi

  if ! release_has_index "$TARGET_SHA"; then
    OUTCOME="failed"
    ACTIVE_RELEASE="$PREVIOUS_RELEASE"
    SUMMARY_NOTE="Rollback target ${TARGET_SHA} does not exist on the host; active release unchanged."
    echo "Error: rollback target ${TARGET_SHA} does not exist on the host; active release unchanged." >&2
    write_outputs
    write_summary
    exit 1
  fi

  if ! activate_release "$TARGET_SHA"; then
    handle_failure "activation"
  fi
  if ! smoke_check; then
    handle_failure "smoke verification"
  fi

  ACTIVE_RELEASE="$TARGET_SHA"
  OUTCOME="rolled_back"
  SUMMARY_NOTE="Manual rollback activated ${TARGET_SHA} and passed smoke verification."
  if ! record_metadata "$TARGET_SHA" "$ACTIVE_RELEASE" "$PREVIOUS_RELEASE" "$MODE" "$OUTCOME" "$SUMMARY_NOTE"; then
    OUTCOME="failed"
    SUMMARY_NOTE="Rollback activated ${TARGET_SHA} and passed smoke verification, but recording deployment metadata failed."
    write_outputs
    write_summary
    exit 1
  fi

  write_outputs
  write_summary
  log "Rollback to ${TARGET_SHA} succeeded."
  exit 0
}

if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  main "$@"
fi
