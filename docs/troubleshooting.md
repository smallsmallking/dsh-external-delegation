# Troubleshooting

## Quota is empty or keeps failing

1. Verify the proxy, if you use one:
   ```bash
   curl -x "$HTTPS_PROXY" -sS -o /dev/null -w '%{http_code}\n' https://www.google.com
   ```
   A `000` or SSL EOF means the proxy node is down (for example an expired
   subscription), not a plugin bug.
2. Verify the CLIs:
   ```bash
   codex --version
   agy usage --json
   ```
3. Codex quota needs `chatgpt.com`; Antigravity quota needs the Google OAuth
   endpoints. If either is unreachable, the panel shows a stable error code and
   keeps the last snapshot.

## Antigravity ACP fails at `new-session`

`agy` must be signed in under the configured `AGY_HOME`:

```bash
HOME=<dest-root>/agy-home HTTPS_PROXY=... /path/to/agy --login
```

If the log says `You are not logged into Antigravity` or
`oauth2.googleapis.com: EOF`, the login is missing or the proxy is down.

## `@deepseek-ai/schemastery` cannot be resolved

The bundle imports the DSH-provided package. `install.sh` links
`bundles/delegation-switches/node_modules` to the profile's `node_modules`.
Re-run the installer; if it still fails, confirm the profile has the package:

```bash
ls <profile>/node_modules/@deepseek-ai/schemastery
```

## Model changes revert to the default

This was a bug in versions before 0.1.0. 0.1.0 adds
`GET /api/delegation-settings` and keeps the returned effective value after a
save. Make sure the running host has the new `index.js` (restart DSH).

## Panel or settings do not update

- `client.js` changes need a page refresh.
- `index.js` changes need a DSH restart.
- If you reinstalled, confirm the profile `package.json` points `link:` to the
  new bundle path.

## Multiple profiles change each other's Codex model

Codex reads a single `~/.codex/config.toml`. Writes are locked and backed up,
but profiles still share it. Run one profile at a time, or restore from
`~/.codex/config.toml.bak.delegation.orig`.
