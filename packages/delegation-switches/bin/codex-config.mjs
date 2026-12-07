#!/usr/bin/env node
/**
 * Atomically update the two top-level model fields in ~/.codex/config.toml.
 *
 * Only the region before the first `[table]` header is touched, so a same-named
 * key inside `[profiles.*]` or `[mcp_servers.*]` is preserved. The file is
 * created when missing; writes use a lock file and a unique temporary file
 * followed by rename, and the pre-change content is kept as a backup.
 *
 * Usage: node codex-config.mjs <model> <reasoningEffort>
 *        CODEX_CONFIG_PATH=/path/to/config.toml node codex-config.mjs ...
 */
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { homedir } from 'node:os'

const [model, effort] = process.argv.slice(2)
if (!/^[A-Za-z0-9._-]+$/.test(model || '') || !/^[A-Za-z0-9._-]+$/.test(effort || '')) {
  console.error('invalid model or effort value')
  process.exit(2)
}

const target = process.env.CODEX_CONFIG_PATH || join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'config.toml')
const directory = dirname(target)
mkdirSync(directory, { recursive: true })

const lockPath = `${target}.delegation.lock`
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
let lockFd = null
for (let attempt = 0; attempt < 50; attempt += 1) {
  try {
    lockFd = openSync(lockPath, 'wx')
    break
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    try {
      if (Date.now() - statSync(lockPath).mtimeMs > 10_000) rmSync(lockPath, { force: true })
    } catch { /* lock disappeared */ }
    sleep(100)
  }
}
if (lockFd === null) {
  console.error('could not acquire config lock')
  process.exit(3)
}

try {
  const original = existsSync(target) ? readFileSync(target, 'utf8') : ''
  if (original) {
    try {
      if (!existsSync(`${target}.bak.delegation.orig`)) writeFileSync(`${target}.bak.delegation.orig`, original)
    } catch { /* best effort */ }
    try { writeFileSync(`${target}.bak.delegation`, original) } catch { /* best effort */ }
  }

  const lines = original === '' ? [] : original.split(/\r?\n/)
  const eol = original.includes('\r\n') ? '\r\n' : '\n'
  let topEnd = lines.findIndex(line => /^\s*\[/.test(line))
  if (topEnd === -1) topEnd = lines.length

  const setTop = (key, value) => {
    for (let i = 0; i < topEnd; i += 1) {
      if (new RegExp(`^\\s*${key}\\s*=`).test(lines[i])) {
        lines[i] = `${key} = "${value}"`
        return
      }
    }
    lines.splice(topEnd, 0, `${key} = "${value}"`)
    topEnd += 1
  }
  setTop('model', model)
  setTop('model_reasoning_effort', effort)

  const next = lines.join(eol)
  const temp = `${target}.tmp.${process.pid}.${randomBytes(4).toString('hex')}`
  writeFileSync(temp, next, { mode: 0o600 })
  renameSync(temp, target)
  console.log(`OK model=${model} effort=${effort}`)
} finally {
  if (lockFd !== null) {
    try { closeSync(lockFd) } catch { /* ignore */ }
    try { rmSync(lockPath, { force: true }) } catch { /* ignore */ }
  }
}
