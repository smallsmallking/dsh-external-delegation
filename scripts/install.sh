#!/usr/bin/env bash
# Install / uninstall the DSH external-delegation bundles into a profile.
# No python3 dependency: rendering and manifest edits use Node.js.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
SRC="$REPO_ROOT/packages"

log()  { printf '[install] %s\n' "$*"; }
warn() { printf '[install] WARN: %s\n' "$*" >&2; }
die()  { printf '[install] ERROR: %s\n' "$*" >&2; exit 1; }

usage() {
  cat <<'EOF'
Usage: install.sh [options]

  --profile <name>       DSH profile name (default: $DSH_PROFILE or "web")
  --profile-dir <dir>    explicit profile directory
  --dest-root <dir>      install root (default: ~/.dsh/external-delegation/profiles/<profile>)
  --agy-path <path>      agy executable (auto-detected otherwise)
  --codex-path <path>    codex executable (auto-detected otherwise)
  --proxy <url>          HTTP(S) proxy for child CLIs (default: inherit env, else none)
  --no-proxy             do not configure a proxy
  --agy-home <dir>       HOME for Antigravity CLI (default: <dest-root>/agy-home)
  --dry-run              print the plan and change nothing
  --uninstall            remove links and manifest entries (keeps user data)
  --purge                with --uninstall, also remove agy-home and config
  -h, --help             show this help
EOF
}

PROFILE="${DSH_PROFILE:-web}"
PROFILE_DIR="${DSH_PROFILE_DIR:-}"
DEST_ROOT=""
AGY_BIN=""
CODEX_BIN=""
AGY_HOME=""
PROXY_URL="${HTTPS_PROXY:-${https_proxy:-${HTTP_PROXY:-${http_proxy:-}}}}"
NO_PROXY_VALUE="${NO_PROXY:-${no_proxy:-127.0.0.1,localhost}}"
MODE="install"
DRY_RUN=0
PURGE=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    --dry-run) DRY_RUN=1; shift ;;
    --uninstall) MODE="uninstall"; shift ;;
    --purge) PURGE=1; shift ;;
    --profile)
      [[ $# -ge 2 ]] || die "--profile needs a value"
      PROFILE="$2"; shift 2 ;;
    --profile-dir)
      [[ $# -ge 2 ]] || die "--profile-dir needs a value"
      PROFILE_DIR="$2"; shift 2 ;;
    --dest-root)
      [[ $# -ge 2 ]] || die "--dest-root needs a value"
      DEST_ROOT="$2"; shift 2 ;;
    --agy-path)
      [[ $# -ge 2 ]] || die "--agy-path needs a value"
      AGY_BIN="$2"; shift 2 ;;
    --codex-path)
      [[ $# -ge 2 ]] || die "--codex-path needs a value"
      CODEX_BIN="$2"; shift 2 ;;
    --proxy)
      [[ $# -ge 2 ]] || die "--proxy needs a value"
      PROXY_URL="$2"; shift 2 ;;
    --no-proxy) PROXY_URL=""; NO_PROXY_VALUE=""; shift ;;
    --agy-home)
      [[ $# -ge 2 ]] || die "--agy-home needs a value"
      AGY_HOME="$2"; shift 2 ;;
    *) die "unknown argument: $1 (try --help)" ;;
  esac
done

command -v node >/dev/null 2>&1 || die "node not found on PATH"
NODE_BIN="$(command -v node)"
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[[ "$NODE_MAJOR" -ge 20 ]] || warn "Node.js $NODE_MAJOR detected; Node >= 20 is recommended"

PROFILE_DIR="${PROFILE_DIR:-$HOME/.dsh/profiles/$PROFILE}"
[[ -d "$PROFILE_DIR" ]] || die "profile directory not found: $PROFILE_DIR (start DSH once)"
PROFILE_DIR="$(cd -- "$PROFILE_DIR" && pwd -P)"
[[ -f "$PROFILE_DIR/package.json" ]] || die "profile manifest not found: $PROFILE_DIR/package.json"

absolute_path() { node -e 'console.log(require("node:path").resolve(process.argv[1]))' -- "$1"; }
rename_path() { node -e 'require("node:fs").renameSync(process.argv[1], process.argv[2])' -- "$1" "$2"; }
DEST_ROOT="$(absolute_path "${DEST_ROOT:-$HOME/.dsh/external-delegation/profiles/$PROFILE}")"
BUNDLE_DIR="$DEST_ROOT/bundles"
AGY_HOME_ARG="$AGY_HOME"
AGY_HOME="$(absolute_path "${AGY_HOME:-$DEST_ROOT/agy-home}")"
AGY_CONFIG="$DEST_ROOT/agy-delegation.json"
MANIFEST="$DEST_ROOT/install-manifest.json"
LOCAL_DIR="$PROFILE_DIR/node_modules/@local"
LINK_NAMES=(dsh-delegation-switches dsh-subagent-antigravity-acp)
BUNDLE_NAMES=(delegation-switches antigravity-subagent)

remove_release() {
  if [[ "$1" =~ ^\.bundles\.[a-zA-Z0-9]{8}/bundles$ ]]; then
    rm -rf -- "$DEST_ROOT/${1%/bundles}"
  fi
}

STAGING="" PROFILE_STAGE="" LOCK="" KEEP_STAGING=0 ROLLBACK=0
cleanup() {
  local status=$? path i
  if [[ "$ROLLBACK" == "1" ]]; then
    for i in "${!LINK_NAMES[@]}"; do
      path="$LOCAL_DIR/${LINK_NAMES[i]}"
      if [[ -L "$PROFILE_STAGE/old-$i" ]]; then
        rename_path "$PROFILE_STAGE/old-$i" "$path" || warn "could not restore $path"
      else
        [[ ! -L "$path" ]] || rm -f -- "$path"
      fi
    done
    if [[ -e "$STAGING/old-manifest" || -L "$STAGING/old-manifest" ]]; then
      rename_path "$STAGING/old-manifest" "$MANIFEST" || warn "could not restore $MANIFEST"
    else
      [[ ! -f "$MANIFEST" ]] || rm -f -- "$MANIFEST"
    fi
    if [[ -e "$STAGING/old-bundles" || -L "$STAGING/old-bundles" ]]; then
      if ! rename_path "$STAGING/old-bundles" "$BUNDLE_DIR"; then
        # A legacy directory cannot replace a symlink using rename alone.
        if [[ -d "$STAGING/old-bundles" && ! -L "$STAGING/old-bundles" && -L "$BUNDLE_DIR" ]]; then
          rm -f -- "$BUNDLE_DIR"
          rename_path "$STAGING/old-bundles" "$BUNDLE_DIR" || KEEP_STAGING=1
        else
          KEEP_STAGING=1
        fi
      fi
    elif [[ -L "$BUNDLE_DIR" ]]; then
      rm -f -- "$BUNDLE_DIR"
    fi
  fi
  if [[ -n "$STAGING" && "$KEEP_STAGING" == "0" ]]; then rm -rf -- "$STAGING"; fi
  if [[ -n "$PROFILE_STAGE" ]]; then rm -rf -- "$PROFILE_STAGE"; fi
  if [[ -n "$LOCK" ]]; then rmdir -- "$LOCK"; fi
  return "$status"
}

lock_profile() {
  local path="$PROFILE_DIR/.external-delegation.lock"
  mkdir -- "$path" || die "another installer is using $PROFILE_DIR"
  LOCK="$path"
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

if [[ "$MODE" == "uninstall" ]]; then
  log "Uninstalling from $PROFILE_DIR"
  if [[ "$DRY_RUN" == "1" ]]; then
    log "dry-run: would remove links, manifest entries and $BUNDLE_DIR"
    exit 0
  fi
  lock_profile
  if [[ "$PURGE" == "1" && -z "$AGY_HOME_ARG" && -f "$MANIFEST" ]]; then
    AGY_HOME="$(node -e 'const m=JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8")); console.log(m.agyHome || process.argv[2])' -- "$MANIFEST" "$AGY_HOME")"
  fi
  node "$SCRIPT_DIR/update-manifest.mjs" "$PROFILE_DIR" uninstall "$BUNDLE_DIR/delegation-switches" "$BUNDLE_DIR/antigravity-subagent"
  for i in "${!LINK_NAMES[@]}"; do
    path="$LOCAL_DIR/${LINK_NAMES[i]}"
    if [[ -L "$path" && "$(readlink -- "$path")" == "$BUNDLE_DIR/${BUNDLE_NAMES[i]}" ]]; then
      rm -f -- "$path"
    fi
  done
  if [[ -L "$BUNDLE_DIR" ]]; then release="$(readlink -- "$BUNDLE_DIR")"; else release=""; fi
  rm -rf -- "$BUNDLE_DIR" "$MANIFEST"
  remove_release "$release"
  if [[ "$PURGE" == "1" ]]; then rm -rf -- "$AGY_HOME" "$AGY_CONFIG"; fi
  log "Uninstalled (user data kept unless --purge was given)"
  exit 0
fi

if [[ -z "$AGY_BIN" ]]; then
  AGY_BIN="$(command -v agy || true)"
  [[ -z "$AGY_BIN" && -x "$HOME/.local/bin/agy" ]] && AGY_BIN="$HOME/.local/bin/agy"
fi
if [[ -z "$CODEX_BIN" ]]; then
  CODEX_BIN="$(command -v codex || true)"
fi
if [[ -n "$AGY_BIN" ]]; then
  [[ -x "$AGY_BIN" ]] || die "agy is not executable: $AGY_BIN"
  AGY_BIN="$(absolute_path "$AGY_BIN")"
else
  warn "agy not found; Antigravity delegation will be unavailable"
fi
if [[ -n "$CODEX_BIN" ]]; then
  [[ -x "$CODEX_BIN" ]] || die "codex is not executable: $CODEX_BIN"
  CODEX_BIN="$(absolute_path "$CODEX_BIN")"
else
  warn "codex not found; Codex delegation/quota will be unavailable"
fi

VARS_JSON="$(
  NODE_BIN="$NODE_BIN" AGY_BIN="$AGY_BIN" CODEX_BIN="$CODEX_BIN" \
  AGY_HOME="$AGY_HOME" AGY_CONFIG="$AGY_CONFIG" \
  CODEX_CONFIG_SCRIPT="$BUNDLE_DIR/delegation-switches/bin/codex-config.mjs" \
  ACP_WRAPPER="$BUNDLE_DIR/delegation-switches/bin/acp-wrapper.mjs" \
  PROXY_URL="$PROXY_URL" NO_PROXY_VALUE="$NO_PROXY_VALUE" node - <<'JS'
const keys = ['NODE_BIN', 'AGY_BIN', 'CODEX_BIN', 'AGY_HOME', 'AGY_CONFIG',
  'CODEX_CONFIG_SCRIPT', 'ACP_WRAPPER', 'PROXY_URL', 'NO_PROXY_VALUE']
const vars = Object.fromEntries(keys.map(key => [key, process.env[key]]))
vars.PROXY_ENV_LINES = vars.PROXY_URL ? [
  `          HTTP_PROXY: ${JSON.stringify(vars.PROXY_URL)}`,
  `          HTTPS_PROXY: ${JSON.stringify(vars.PROXY_URL)}`,
  `          NO_PROXY: ${JSON.stringify(vars.NO_PROXY_VALUE)}`,
].join('\n') : ''
console.log(JSON.stringify(vars))
JS
)"

if [[ "$DRY_RUN" == "1" ]]; then
  STAGING="$(mktemp -d)"
else
  lock_profile
  mkdir -p -- "$DEST_ROOT"
  STAGING="$(mktemp -d "$DEST_ROOT/.bundles.XXXXXXXX")"
fi

node "$SCRIPT_DIR/render-bundle.mjs" "$SRC" "$STAGING/bundles" "$VARS_JSON"
SW="$STAGING/bundles/delegation-switches"
ACP="$STAGING/bundles/antigravity-subagent"

[[ -f "$SW/index.js" && -f "$SW/client.js" && -f "$SW/cordis.patch.yml" && -f "$ACP/cordis.patch.yml" ]] || die "rendered bundle is incomplete"
for f in "$SW/index.js" "$SW/client.js" "$SW/bin/acp-wrapper.mjs" "$SW/bin/codex-config.mjs"; do
  node --check "$f" || die "syntax check failed: $f"
done
bash -n "$SCRIPT_DIR/install.sh" || die "install.sh syntax check failed"

# The bundle imports @deepseek-ai/schemastery; link the profile's node_modules
# so ESM resolution from the real bundle path works on a fresh machine.
ln -sfn "$PROFILE_DIR/node_modules" "$SW/node_modules"
if [[ -d "$PROFILE_DIR/node_modules/@deepseek-ai/schemastery" ]]; then
  ( cd "$SW" && node --input-type=module -e "import('@deepseek-ai/schemastery').then(()=>{},e=>{console.error(e.message);process.exit(1)})" ) \
    || die "cannot resolve @deepseek-ai/schemastery from the rendered bundle"
fi

if [[ "$DRY_RUN" == "1" ]]; then
  log "dry-run plan:"
  log "  profile:  $PROFILE_DIR"
  log "  bundles:  $BUNDLE_DIR"
  log "  agy:      ${AGY_BIN:-<not found>}"
  log "  codex:    ${CODEX_BIN:-<not found>}"
  log "  proxy:    ${PROXY_URL:-<none>}"
  exit 0
fi

mkdir -p -- "$AGY_HOME" "$LOCAL_DIR"
[[ -f "$AGY_CONFIG" ]] || printf '{\n  "antigravityModelId": "gemini-4-neon-high"\n}\n' > "$AGY_CONFIG"

PROFILE_STAGE="$(mktemp -d "$LOCAL_DIR/.external-delegation.XXXXXXXX")"
for i in "${!LINK_NAMES[@]}"; do
  path="$LOCAL_DIR/${LINK_NAMES[i]}"
  if [[ -L "$path" ]]; then
    cp -P -- "$path" "$PROFILE_STAGE/old-$i"
  elif [[ -e "$path" ]]; then
    die "profile link path is already in use: $path"
  fi
  ln -s -- "$BUNDLE_DIR/${BUNDLE_NAMES[i]}" "$PROFILE_STAGE/new-$i"
done
[[ -f "$MANIFEST" || -L "$MANIFEST" || ! -e "$MANIFEST" ]] || die "manifest path is already in use: $MANIFEST"
if [[ -e "$MANIFEST" || -L "$MANIFEST" ]]; then cp -P -- "$MANIFEST" "$STAGING/old-manifest"; fi
OLD_RELEASE=""
if [[ -L "$BUNDLE_DIR" ]]; then
  OLD_RELEASE="$(readlink -- "$BUNDLE_DIR")"
  cp -P -- "$BUNDLE_DIR" "$STAGING/old-bundles"
elif [[ -e "$BUNDLE_DIR" && ! -d "$BUNDLE_DIR" ]]; then
  die "bundle path is already in use: $BUNDLE_DIR"
fi
ln -s -- "${STAGING##*/}/bundles" "$STAGING/new-bundles"
node - "$STAGING/new-manifest" "$PROFILE" "$PROFILE_DIR" "$BUNDLE_DIR" "$VARS_JSON" <<'JS'
const [file, profile, profileDir, bundleDir, varsJson] = process.argv.slice(2)
const vars = JSON.parse(varsJson)
require('node:fs').writeFileSync(file, JSON.stringify({
  version: '0.1.0', installedAt: new Date().toISOString(), profile, profileDir, bundleDir,
  agyBin: vars.AGY_BIN, codexBin: vars.CODEX_BIN, agyHome: vars.AGY_HOME,
  agyConfig: vars.AGY_CONFIG, proxy: vars.PROXY_URL,
}, null, 2) + '\n', { mode: 0o600 })
JS

ROLLBACK=1
# Migrate the original directory once. Later updates replace the bundle symlink in one rename.
if [[ -d "$BUNDLE_DIR" && ! -L "$BUNDLE_DIR" ]]; then rename_path "$BUNDLE_DIR" "$STAGING/old-bundles"; fi
rename_path "$STAGING/new-bundles" "$BUNDLE_DIR"
for i in "${!LINK_NAMES[@]}"; do
  rename_path "$PROFILE_STAGE/new-$i" "$LOCAL_DIR/${LINK_NAMES[i]}"
done
rename_path "$STAGING/new-manifest" "$MANIFEST"

node "$SCRIPT_DIR/update-manifest.mjs" "$PROFILE_DIR" install \
  "$BUNDLE_DIR/delegation-switches" "$BUNDLE_DIR/antigravity-subagent"

KEEP_STAGING=1 ROLLBACK=0
rm -rf -- "$STAGING/old-bundles" "$STAGING/old-manifest"
remove_release "$OLD_RELEASE"
log "Installed. Restart DSH, then confirm both bundles are enabled in Plugins."
log "  bundles: $BUNDLE_DIR"
log "  profile: $PROFILE_DIR"
