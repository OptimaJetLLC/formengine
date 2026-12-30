#!/usr/bin/env bash
#
# simulate-ci-rc-release.sh — local Earthly stand-in for `.github/workflows/ci.yml`
#
# =============================================================================
# USAGE GUIDE
# =============================================================================
#
# Purpose
#   Run the same Earthly targets GitHub Actions runs for FormEngine CI, without
#   pushing a PR. Does NOT run formengine-tools deploy (npm publish to the
#   registry, compose-mirrors, or GitHub mirrors).
#
# Quick start
#   cd <repo-root>
#   cp .env.example .env          # once; fill FORMENGINE_* license secrets
#   ./scripts/simulate-ci-rc-release.sh --help
#   npm run simulate:ci-rc-release -- --pr --all --no-publish
#
# .env autoload
#   On start, the script loads `<repo-root>/.env` if it exists (`set -a; source`).
#   If `.env` is missing, it prints a warning with setup steps and continues
#   using whatever is already in the process environment. Preflight still fails
#   later if `--tests` / `--e2e` / `--all` need license secrets that are unset.
#
# Mirror a normal pull-request gate (recommended before opening a PR)
#   ./scripts/simulate-ci-rc-release.sh --pr --all --no-publish
#   Jobs: checks, tests, e2e, apps-and-views, pack-only bundle, docs.
#
# Fast feedback (static checks + module/component + e2e/browser only)
#   ./scripts/simulate-ci-rc-release.sh --checks --tests --e2e \
#     --skip-bundle --skip-docs --skip-validate --no-publish
#
# RC release producer path (default when not using --pr)
#   ./scripts/simulate-ci-rc-release.sh                  # pack+RC archives + docs + validate
#   ./scripts/simulate-ci-rc-release.sh --all --publish  # + checks/tests/e2e/apps + draft upload
#   ./scripts/simulate-ci-rc-release.sh --no-publish     # never upload, even on rc/*
#   ./scripts/simulate-ci-rc-release.sh --dry-run        # print plan / check tooling only
#
# Flags
#   --checks            earthly +npm-check-all              (Static checks)
#   --tests             earthly +npm-test                   (Module and component tests)
#   --e2e               earthly +npm-e2e                    (E2E and browser tests)
#   --apps-and-views    earthly +npm-build-apps-and-views   (Build apps and views)
#   --all               enable --checks --tests --e2e --apps-and-views
#   --pr                PREPARE_RC_ARCHIVES=0 → pack-only bundle (non-RC PR path)
#   --rc                PREPARE_RC_ARCHIVES=1 → RC archives (default)
#   --publish           upload draft GitHub release (needs GH_TOKEN)
#   --no-publish        never upload (overrides auto-publish on rc/*)
#   --skip-bundle       skip bundle / archive prepare
#   --skip-docs         skip documentation site archives
#   --skip-validate     skip local archive validation
#   --dry-run           resolve flags + preflight; do not run Earthly
#   -h, --help          print this guide
#
# GHA job → Earthly target map (orchestrated by ci.yml)
#   Static checks                 → +npm-check-all
#   Module and component tests    → +npm-test
#   E2E and browser tests         → +npm-e2e
#   Build apps and view packages  → +npm-build-apps-and-views
#   ci-bundle.yml                 → +prepare-rc-archives-from-pack (RC) or +npm-bundle (PR)
#   ci-build-documentation.yml    → +prepare-documentation-sites-archives
#   ci-publish-rc-release.yml     → validate + +npm-publish-rc-release (optional)
#
# Environment variables
#   Loaded from `.env` when present. Also accepted from the shell.
#
#   Tests / e2e (required with --tests, --e2e, or --all):
#     FORMENGINE_TEST_LICENSE_KEY
#     FORMENGINE_TEST_LICENSE_KEYS_JSON
#     FORMENGINE_FORMS_WITH_VERSIONS_LICENSE_KEY   (optional)
#     Passed to Earthly as `--secret NAME` (same as GHA).
#
#   Publish (required on rc/* by default, or with --publish):
#     GH_TOKEN          contents:write token; GITHUB_TOKEN accepted as alias
#                       example: export GH_TOKEN="$(gh auth token)"
#     GITHUB_REPOSITORY / GITHUB_SHA
#                       inferred from git/gh when unset; passed as REPO_SLUG /
#                       GITHUB_SHA build args (Earthly reserves GITHUB_REPOSITORY)
#
#   Optional overrides:
#     ARCHIVES_DIR          default `.archives`
#     PREPARE_RC_ARCHIVES   `1` RC archives (default), `0` pack-only / --pr
#     EARTHLY_BIN           default `earthly`
#     EARTHLY_EXTRA_ARGS    appended to every earthly call
#
#   Set inside Earthly targets (normally no need to set locally):
#     NODE_OPTIONS=--max-old-space-size=8192
#     CI=true
#     PLAYWRIGHT_DOCKER=1
#     PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
#
# Prerequisites
#   earthly, git, Docker (Earthly backend)
#   node — when archive validation runs (default RC flow)
#   gh   — optional; used to infer GITHUB_REPOSITORY
#
# =============================================================================
#

set -euo pipefail

if [ -z "${BASH_VERSION:-}" ]; then
  exec /usr/bin/env bash "$0" "$@"
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

log() {
  printf '==> %s\n' "$*"
}

warn() {
  printf 'warning: %s\n' "$*" >&2
}

die() {
  printf 'error: %s\n' "$*" >&2
  exit 1
}

usage() {
  sed -n '2,/^set -euo pipefail$/p' "$0" | sed '1d;$d' | sed 's/^# \{0,1\}//'
}

# Load `<repo-root>/.env` when present. Warn with setup details when missing.
load_repo_dotenv() {
  local env_file="${REPO_ROOT}/.env"
  local example_file="${REPO_ROOT}/.env.example"

  if [[ -f "${env_file}" ]]; then
    log "Loading environment from ${env_file}"
    set -a
    # shellcheck disable=SC1090
    source "${env_file}"
    set +a
    return 0
  fi

  warn "No ${env_file} found; continuing with the current process environment."
  warn "Create one so --tests / --e2e / --all can pick up GHA license secrets automatically:"
  warn "  cp .env.example .env"
  warn "Then set at least:"
  warn "  FORMENGINE_TEST_LICENSE_KEY"
  warn "  FORMENGINE_TEST_LICENSE_KEYS_JSON"
  warn "Optional:"
  warn "  FORMENGINE_FORMS_WITH_VERSIONS_LICENSE_KEY"
  if [[ -f "${example_file}" ]]; then
    warn "Template: ${example_file}"
  else
    warn "Expected template missing: ${example_file}"
  fi
  warn "Already-exported shell variables are still used if set."
}

ARCHIVES_DIR="${ARCHIVES_DIR:-.archives}"
export ARCHIVES_DIR
PREPARE_RC_ARCHIVES="${PREPARE_RC_ARCHIVES:-1}"
EARTHLY_BIN="${EARTHLY_BIN:-earthly}"
EARTHLY_EXTRA_ARGS="${EARTHLY_EXTRA_ARGS:-}"

RUN_CHECKS=false
RUN_TESTS=false
RUN_E2E=false
RUN_BUNDLE=true
RUN_DOCS=true
RUN_APPS_AND_VIEWS=false
RUN_VALIDATE=true
RUN_PUBLISH=false
PUBLISH_EXPLICIT=false
PREPARE_RC_ARCHIVES_EXPLICIT=false
DRY_RUN=false

require_command() {
  command -v "$1" >/dev/null 2>&1 || die "Missing required command: $1"
}

report_missing_requirements() {
  local -n missing_commands="$1"
  local -n missing_env="$2"

  if [[ ${#missing_commands[@]} -gt 0 || ${#missing_env[@]} -gt 0 ]]; then
    printf 'error: preflight failed\n' >&2
    if [[ ${#missing_commands[@]} -gt 0 ]]; then
      printf '  missing commands:\n' >&2
      printf '    - %s\n' "${missing_commands[@]}" >&2
    fi
    if [[ ${#missing_env[@]} -gt 0 ]]; then
      printf '  missing environment variables:\n' >&2
      printf '    - %s\n' "${missing_env[@]}" >&2
      if [[ " ${missing_env[*]} " == *" GH_TOKEN "* ]]; then
        printf '  hint: export GH_TOKEN="$(gh auth token)" or set GITHUB_TOKEN\n' >&2
      fi
      if [[ " ${missing_env[*]} " == *" FORMENGINE_TEST_LICENSE_KEY "* || " ${missing_env[*]} " == *" FORMENGINE_TEST_LICENSE_KEYS_JSON "* ]]; then
        printf '  hint: cp .env.example .env, fill FORMENGINE_* secrets, then re-run (script autoloads .env)\n' >&2
      fi
    fi
    exit 1
  fi
}

log_preflight_plan() {
  local plan="none"

  if [[ "${RUN_CHECKS}" == true ]]; then plan="checks"; fi
  if [[ "${RUN_TESTS}" == true ]]; then
    [[ "${plan}" == "none" ]] && plan="tests" || plan="${plan} tests"
  fi
  if [[ "${RUN_E2E}" == true ]]; then
    [[ "${plan}" == "none" ]] && plan="e2e" || plan="${plan} e2e"
  fi
  if [[ "${RUN_BUNDLE}" == true ]]; then
    [[ "${plan}" == "none" ]] && plan="bundle" || plan="${plan} bundle"
  fi
  if [[ "${RUN_DOCS}" == true ]]; then
    [[ "${plan}" == "none" ]] && plan="docs" || plan="${plan} docs"
  fi
  if [[ "${RUN_APPS_AND_VIEWS}" == true ]]; then
    [[ "${plan}" == "none" ]] && plan="apps-and-views" || plan="${plan} apps-and-views"
  fi
  if [[ "${RUN_VALIDATE}" == true && "${PREPARE_RC_ARCHIVES}" == 1 ]]; then
    [[ "${plan}" == "none" ]] && plan="validate" || plan="${plan} validate"
  fi
  if [[ "${RUN_PUBLISH}" == true ]]; then
    [[ "${plan}" == "none" ]] && plan="publish" || plan="${plan} publish"
  fi

  log "Preflight plan: ${plan}"
  if [[ "${RUN_PUBLISH}" == true ]]; then
    log "Publish target: ${GITHUB_REPOSITORY:-pending} @ ${GITHUB_SHA:-pending}"
  elif [[ "${PREPARE_RC_ARCHIVES}" == 1 ]]; then
    log "Publish disabled: use --publish or run on an rc/* branch to mirror CI publish-rc-release"
  fi
}

resolve_gh_token() {
  if [[ -n "${GH_TOKEN:-}" ]]; then
    export GH_TOKEN
    return
  fi

  if [[ -n "${GITHUB_TOKEN:-}" ]]; then
    export GH_TOKEN="${GITHUB_TOKEN}"
    log "Using GITHUB_TOKEN as GH_TOKEN"
  fi
}

run_earthly() {
  # shellcheck disable=SC2086
  "${EARTHLY_BIN}" --ci ${EARTHLY_EXTRA_ARGS} "$@"
}

# Match ci-tests.yml / ci-e2e.yml: pass license secrets from the environment.
run_earthly_with_test_secrets() {
  run_earthly \
    --secret FORMENGINE_TEST_LICENSE_KEY \
    --secret FORMENGINE_TEST_LICENSE_KEYS_JSON \
    --secret FORMENGINE_FORMS_WITH_VERSIONS_LICENSE_KEY \
    "$@"
}

infer_github_repository() {
  if [[ -n "${GITHUB_REPOSITORY:-}" ]]; then
    printf '%s' "${GITHUB_REPOSITORY}"
    return
  fi

  if command -v gh >/dev/null 2>&1; then
    gh repo view --json nameWithOwner --jq .nameWithOwner 2>/dev/null && return
  fi

  local remote_url
  remote_url="$(git -C "${REPO_ROOT}" config --get remote.origin.url 2>/dev/null || true)"
  [[ -n "${remote_url}" ]] || die "Set GITHUB_REPOSITORY (could not infer from git remote)"

  case "${remote_url}" in
    git@github.com:*)
      printf '%s' "${remote_url#git@github.com:}" | sed 's/\.git$//'
      ;;
    https://github.com/*)
      printf '%s' "${remote_url#https://github.com/}" | sed 's/\.git$//'
      ;;
    *)
      die "Unsupported git remote URL for GITHUB_REPOSITORY inference: ${remote_url}"
      ;;
  esac
}

resolve_publish_env() {
  if [[ -z "${GITHUB_REPOSITORY:-}" ]]; then
    export GITHUB_REPOSITORY="$(infer_github_repository)"
  fi
  if [[ -z "${GITHUB_SHA:-}" ]]; then
    export GITHUB_SHA="$(git -C "${REPO_ROOT}" rev-parse HEAD)"
  fi
  export ARCHIVES_DIR
}

check_requirements() {
  local -a MISSING_COMMANDS=()
  local -a MISSING_ENV=()

  if ! command -v "${EARTHLY_BIN}" >/dev/null 2>&1; then
    MISSING_COMMANDS+=("${EARTHLY_BIN}")
  fi
  if ! command -v git >/dev/null 2>&1; then
    MISSING_COMMANDS+=('git')
  fi

  if [[ "${RUN_VALIDATE}" == true && "${PREPARE_RC_ARCHIVES}" == 1 ]]; then
    if ! command -v node >/dev/null 2>&1; then
      MISSING_COMMANDS+=('node')
    fi
  fi

  if [[ "${RUN_TESTS}" == true || "${RUN_E2E}" == true ]]; then
    if [[ -z "${FORMENGINE_TEST_LICENSE_KEY:-}" ]]; then
      MISSING_ENV+=('FORMENGINE_TEST_LICENSE_KEY')
    fi
    if [[ -z "${FORMENGINE_TEST_LICENSE_KEYS_JSON:-}" ]]; then
      MISSING_ENV+=('FORMENGINE_TEST_LICENSE_KEYS_JSON')
    fi
  fi

  if [[ "${RUN_PUBLISH}" == true ]]; then
    if [[ "${PREPARE_RC_ARCHIVES}" != 1 ]]; then
      die "Cannot publish without RC archives; rerun without --pr or set PREPARE_RC_ARCHIVES=1"
    fi

    resolve_gh_token
    if [[ -z "${GH_TOKEN:-}" ]]; then
      MISSING_ENV+=('GH_TOKEN')
    fi
    resolve_publish_env
    if [[ -z "${GITHUB_REPOSITORY:-}" ]]; then
      MISSING_ENV+=('GITHUB_REPOSITORY')
    fi
    if [[ -z "${GITHUB_SHA:-}" ]]; then
      MISSING_ENV+=('GITHUB_SHA')
    fi
  elif [[ "${RUN_VALIDATE}" == true && "${PREPARE_RC_ARCHIVES}" == 1 && "${RUN_BUNDLE}" == false ]]; then
    if [[ ! -d "${REPO_ROOT}/${ARCHIVES_DIR}" ]]; then
      die "ARCHIVES_DIR does not exist: ${ARCHIVES_DIR} (run bundle first or drop --skip-bundle)"
    fi
  fi

  report_missing_requirements MISSING_COMMANDS MISSING_ENV
  log_preflight_plan

  if [[ "${RUN_PUBLISH}" == true && "${RUN_BUNDLE}" == false && ! -d "${REPO_ROOT}/${ARCHIVES_DIR}" ]]; then
    die "ARCHIVES_DIR does not exist: ${ARCHIVES_DIR} (run bundle first or drop --skip-bundle)"
  elif [[ "${RUN_VALIDATE}" == true && "${PREPARE_RC_ARCHIVES}" == 1 && "${RUN_BUNDLE}" == false && ! -d "${REPO_ROOT}/${ARCHIVES_DIR}" ]]; then
    die "ARCHIVES_DIR does not exist: ${ARCHIVES_DIR} (run bundle first or drop --skip-bundle)"
  fi

  if [[ "${RUN_PUBLISH}" == true ]]; then
    log "Publish env: GITHUB_REPOSITORY=${GITHUB_REPOSITORY} GITHUB_SHA=${GITHUB_SHA} GH_TOKEN=***"
  fi
}

validate_archives_at() {
  local archives_dir="$1"
  test -d "$archives_dir" || die "Missing archives directory $archives_dir"
  find "$archives_dir" -maxdepth 1 -type f | grep -q . || die "$archives_dir is empty"
  local required name
  required=$(node -e "import {REQUIRED_ARCHIVE_FILES} from './scripts/release/constants.ts'; process.stdout.write(REQUIRED_ARCHIVE_FILES.join(' '))")
  for name in $required; do
    test -f "$archives_dir/$name" || die "Missing $archives_dir/$name"
  done
  find "$archives_dir" -maxdepth 1 -type f -name 'react-form-builder-*.tgz' | grep -q . \
    || die "No react-form-builder-*.tgz in $archives_dir"
  log "Archives OK: $archives_dir"
}

validate_archives() {
  log "Validate archives in ${ARCHIVES_DIR}"
  validate_archives_at "${REPO_ROOT}/${ARCHIVES_DIR}"
}

publish_release() {
  local draft_repo="${DRAFT_RELEASE_GITHUB_REPOSITORY:-OptimaJetLLC/formengine}"
  local draft_commitish="${DRAFT_RELEASE_TARGET_COMMITISH:-master}"
  log "Publish draft GitHub release to ${draft_repo} (target_commitish=${draft_commitish})"
  # shellcheck disable=SC2086
  DRAFT_RELEASE_GITHUB_REPOSITORY="${draft_repo}" \
  DRAFT_RELEASE_TARGET_COMMITISH="${draft_commitish}" \
  "${EARTHLY_BIN}" --ci ${EARTHLY_EXTRA_ARGS} --secret GH_TOKEN +npm-publish-rc-release \
    --REPO_SLUG="${draft_repo}" \
    --GITHUB_SHA="${draft_commitish}"
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --checks)
      RUN_CHECKS=true
      shift
      ;;
    --tests)
      RUN_TESTS=true
      shift
      ;;
    --e2e)
      RUN_E2E=true
      shift
      ;;
    --apps-and-views)
      RUN_APPS_AND_VIEWS=true
      shift
      ;;
    --all)
      RUN_CHECKS=true
      RUN_TESTS=true
      RUN_E2E=true
      RUN_APPS_AND_VIEWS=true
      shift
      ;;
    --publish)
      RUN_PUBLISH=true
      PUBLISH_EXPLICIT=true
      shift
      ;;
    --no-publish)
      RUN_PUBLISH=false
      PUBLISH_EXPLICIT=true
      shift
      ;;
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    --skip-bundle)
      RUN_BUNDLE=false
      shift
      ;;
    --skip-docs)
      RUN_DOCS=false
      shift
      ;;
    --skip-validate)
      RUN_VALIDATE=false
      shift
      ;;
    --pr)
      PREPARE_RC_ARCHIVES=0
      PREPARE_RC_ARCHIVES_EXPLICIT=true
      shift
      ;;
    --rc)
      PREPARE_RC_ARCHIVES=1
      PREPARE_RC_ARCHIVES_EXPLICIT=true
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      die "Unknown argument: $1 (use --help)"
      ;;
  esac
done

cd "${REPO_ROOT}"

# Flags are parsed first so `--help` stays quiet. Remember CLI `--pr` / `--rc`
# before sourcing `.env`, which must not override an explicit mode flag.
prepare_rc_archives_from_cli="${PREPARE_RC_ARCHIVES}"

load_repo_dotenv

ARCHIVES_DIR="${ARCHIVES_DIR:-.archives}"
export ARCHIVES_DIR
EARTHLY_BIN="${EARTHLY_BIN:-earthly}"
EARTHLY_EXTRA_ARGS="${EARTHLY_EXTRA_ARGS:-}"
if [[ "${PREPARE_RC_ARCHIVES_EXPLICIT}" == true ]]; then
  PREPARE_RC_ARCHIVES="${prepare_rc_archives_from_cli}"
else
  PREPARE_RC_ARCHIVES="${PREPARE_RC_ARCHIVES:-1}"
fi

if [[ "${PUBLISH_EXPLICIT}" == false ]]; then
  current_branch="$(git branch --show-current 2>/dev/null || true)"
  if [[ "${current_branch}" == rc/* ]]; then
    RUN_PUBLISH=true
  fi
fi

check_requirements

if [[ "${DRY_RUN}" == true ]]; then
  log "Dry run complete."
  exit 0
fi

if [[ "${RUN_CHECKS}" == true ]]; then
  log "CI checks (earthly +npm-check-all)"
  run_earthly +npm-check-all
fi

if [[ "${RUN_TESTS}" == true ]]; then
  log "CI tests (earthly +npm-test)"
  run_earthly_with_test_secrets +npm-test
fi

if [[ "${RUN_E2E}" == true ]]; then
  log "CI e2e (earthly +npm-e2e)"
  run_earthly_with_test_secrets --output +npm-e2e
fi

if [[ "${RUN_BUNDLE}" == true ]]; then
  if [[ "${PREPARE_RC_ARCHIVES}" == 1 ]]; then
    log "CI RC bundle: earthly +prepare-rc-archives-from-pack"
    run_earthly --output +prepare-rc-archives-from-pack
  else
    log "CI bundle: earthly +npm-bundle pack only"
    run_earthly +npm-bundle --prepareRcArchives=0
  fi
fi

if [[ "${RUN_DOCS}" == true ]]; then
  log "CI documentation sites build: earthly +prepare-documentation-sites-archives"
  run_earthly --output +prepare-documentation-sites-archives
fi

if [[ "${RUN_APPS_AND_VIEWS}" == true ]]; then
  log "CI apps and views build (earthly +npm-build-apps-and-views)"
  run_earthly --output +npm-build-apps-and-views
fi

if [[ "${RUN_VALIDATE}" == true ]]; then
  if [[ "${PREPARE_RC_ARCHIVES}" == 1 ]]; then
    validate_archives
  else
    log "Skip archive validation (PREPARE_RC_ARCHIVES=0 / --pr)"
  fi
fi

if [[ "${RUN_PUBLISH}" == true ]]; then
  if [[ ! -d "${REPO_ROOT}/${ARCHIVES_DIR}" ]]; then
    die "ARCHIVES_DIR does not exist: ${ARCHIVES_DIR}"
  fi
  publish_release
fi

log "Done."
