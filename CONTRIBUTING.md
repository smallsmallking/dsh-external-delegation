# Contributing

Thanks for improving dsh-external-delegation.

## Before you open a PR

```bash
npm run verify
npm test
bash scripts/package-release.sh
```

`verify-repo` fails on private home paths, hard-coded proxy defaults, the stale
`gpt-6.2-codex` model name, syntax errors, and unrendered placeholders.

## Placeholders

Shipped bundles keep nine placeholders that `scripts/install.sh` renders:
`__NODE_BIN__`, `__AGY_BIN__`, `__CODEX_BIN__`, `__AGY_HOME__`,
`__AGY_CONFIG__`, `__CODEX_CONFIG_SCRIPT__`, `__ACP_WRAPPER__`,
`__PROXY_URL__`, `__PROXY_ENV_LINES__`. Do not replace them with machine paths.

## Privacy

Never commit tokens, API keys, subscription URLs, or local absolute paths.
Test fixtures under `tests/fixtures/` are exempt from the path check but must
still contain no real credentials.

## Scope

- v0.1 targets Linux/WSL2 and DSH `0.2.2-rc.5`.
- ACP wrapper restructuring and multi-profile Codex isolation are roadmap items.
