# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
[Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-07

### Added

- Public repository layout (`packages/`, `scripts/`, `tests/`, `docs/`).
- `GET /api/delegation-settings` so the browser can read the effective model,
  effort and Antigravity model after a save.
- Installer `--dry-run`, `--uninstall`, `--purge`, profile isolation, staging
  render, syntax/dependency preflight, atomic replacement and rollback.
- `scripts/render-bundle.mjs`, `scripts/update-manifest.mjs`,
  `scripts/verify-repo.mjs`, `scripts/package-release.sh`.
- `node:test` coverage for policy/guard and the Codex TOML updater.

### Changed

- Codex models are now `gpt-6.2-sol` and `gpt-6.2-astra`.
- Quota labels use **remaining** semantics; `Used` suffix removed.
- Quota bars color by remaining percent and show reset time.
- `force=1` refreshes still coalesce with an in-flight request; failures back
  off for 10 seconds.
- Quota child processes receive a minimal environment whitelist; browser errors
  are stable codes/messages, detailed stderr stays in host logs.
- Installer no longer requires `python3`; manifest updates are atomic.
- `codex-config.mjs` creates a missing file, only edits top-level keys, uses a
  lock and atomic rename, and keeps `.bak.delegation.orig` / `.bak.delegation`.
- Both delegation switches default to `false`.
- Panel uses `role="dialog"`, progress bars expose `role="progressbar"`, and the
  back button has an `aria-label` and focus style.
- Read-only / unavailable states are surfaced in the panel and the Plugins card.

### Fixed

- Model save no longer reverts to the schema default in the UI.
- A failed backend keeps its last quota snapshot and shows a retry action instead
  of rendering an empty section.
- The composer entry button keeps its hover/focus background.
- Plugins card loads quota and persisted settings on mount.

### Known limitations

- ACP first-task model barrier remains (documented).
- Multiple profiles still share `~/.codex/config.toml`.
- macOS/Windows are untested.
