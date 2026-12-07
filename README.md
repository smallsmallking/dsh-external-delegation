# dsh-external-delegation

**English** | [简体中文](./README.zh-CN.md)

Local [DeepSeek Harness](https://github.com/deepseek-ai) (DSH) bundles for **external subagent delegation**:

- independent authorization switches for Codex and Antigravity;
- per-backend model + reasoning effort, persisted where the child CLI reads it;
- live Codex / Antigravity quota, reset times and low-quota colors;
- a system-prompt policy **plus** a runtime tool guard, so a disabled backend cannot be called.

> This is a DSH **local bundle**, not an npm package. The installer links both bundles into your DSH profile.

## Features

| | |
|---|---|
| Switches | Codex and Antigravity independently; volatile, effective immediately |
| Models | Codex `gpt-6.2-sol` / `gpt-6.2-astra`; Antigravity `gemini-4-neon-high` / `gemini-4-carbon-high` |
| Effort | `low` / `medium` / `high` |
| Quota | Codex `account/rateLimits/read` over app-server; Antigravity `agy usage --json` |
| Semantics | progress bars show **remaining** percent; `<=15%` red, `<=35%` amber, reset time shown |
| Persistence | profile config + `~/.codex/config.toml` + `agy-delegation.json` |
| Safe defaults | both switches default to **off** |

## Entry points

1. Composer model menu -> **Subagent config** (quick panel with both groups, model submenus and compact quota).
2. **Plugins -> External delegation** (full settings card).

## Architecture

```
delegation-switches
├─ index.js          Config, prompt policy, tool guard, /api/delegation-quota, /api/delegation-settings
├─ client.js         composer panel + Plugins card (DSH ModuleLoader format)
├─ lib/policy.js     pure policyText / guardToolCall
├─ bin/              acp-wrapper.mjs, codex-config.mjs
└─ locale/           en / zh

antigravity-subagent
└─ cordis.patch.yml  registers the antigravity ACP provider + tool
```

Codex subagents come from DSH's own `@deepseek-ai/dsh-subagent-codex`; this repository only wires the switches, models and quota.

## Requirements

- DSH installed and started at least once (default profile `~/.dsh/profiles/web`).
- Node.js **>= 20**.
- Optional: `agy` and `codex`, signed in.
- Proxy optional: set `HTTPS_PROXY` / `HTTP_PROXY`, or pass `--proxy`. No proxy is hard-coded.

## Install

```bash
git clone <this-repo> dsh-external-delegation
cd dsh-external-delegation
bash scripts/install.sh --dry-run
bash scripts/install.sh
```

Options: `--profile`, `--profile-dir`, `--dest-root`, `--agy-path`, `--codex-path`, `--proxy`, `--no-proxy`, `--agy-home`, `--dry-run`, `--uninstall`, `--purge`, `--help`.

The installer renders placeholders in a staging directory, validates syntax and dependency resolution, backs up the previous bundles and `package.json`, replaces atomically, and rolls back on failure.

Restart DSH afterwards:

```bash
systemctl --user restart dsh-web.service
```

## Usage

- Open the composer model menu -> **Subagent config**.
- Toggle Codex / Antigravity; toggles are volatile and take effect immediately.
- Pick a model; the change is persisted through `POST /api/delegation-settings` and the returned effective value is shown (no fallback to defaults).
- Quota shows remaining percent and reset time; a failed backend keeps its last snapshot and shows a retry action.

## Configuration

Models live in `packages/delegation-switches/client.js` (`CODEX_MODELS`, `AGY_MODELS`). Environment overrides: `DSH_CODEX_BIN`, `DSH_DELEGATION_PROXY`, `CODEX_HOME`, `CODEX_CONFIG_PATH`.

## Security and side effects

- No API keys or tokens are stored.
- Quota/settings routes are owner-authenticated; the browser receives stable error codes, while detailed stderr stays in host logs.
- `permission: allow` is required for Antigravity ACP (its tool permission requests would otherwise hang).
- Writes: top-level fields of `~/.codex/config.toml` (with `.bak.delegation.orig` / `.bak.delegation`), `agy-delegation.json`, and the profile `package.json` during install/uninstall.

## Troubleshooting

| Symptom | Check |
|---|---|
| Quota never loads | Proxy works? `curl -x "$HTTPS_PROXY" https://www.google.com` -> 200. Is `codex` / `agy` signed in? |
| Codex quota auth error | Re-login to Codex, then refresh |
| Antigravity delegation fails | `agy usage --json` must work; ACP needs a valid login |
| `@deepseek-ai/schemastery` not found | Re-run `install.sh`; it links `node_modules` into the bundle |
| Model reverts to default | Use this version (has `GET /api/delegation-settings`) |
| Panel unchanged | `index.js` needs a DSH restart; `client.js` only needs a page refresh |

See [docs/troubleshooting.md](docs/troubleshooting.md).

## Known limitations

- **ACP first-task barrier**: `acp-wrapper.mjs` injects `session/set_model` after `session/new` but does not block the first `session/prompt`; the very first task may use the default model. Planned for v0.2.
- **Shared `~/.codex/config.toml`** across profiles: writes are locked and backed up, but full isolation is on the roadmap.
- Validated on Linux/WSL2 with DSH `0.2.2-rc.5`; macOS/Windows untested.
- Depends on DSH UI slots `plugins.item`, `conversation.input.model.options`, `conversation.input.overlay`.

## Development

```bash
npm run verify
npm test
bash scripts/package-release.sh
```

## License

[MIT](./LICENSE)
