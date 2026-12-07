#!/usr/bin/env node
/**
 * Repository gate: no private paths, no stale model name, valid JS/JSON, and
 * every shipped placeholder still present in the bundle sources.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { spawnSync } from 'node:child_process'

const root = new URL('..', import.meta.url).pathname
const errors = []
const textExtensions = new Set(['.js', '.mjs', '.yml', '.yaml', '.json', '.md', '.sh'])

function* files(dir) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.git' || entry === 'dist') continue
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) {
      if (relative(root, path) === 'tests/fixtures') continue
      yield* files(path)
    } else {
      yield path
    }
  }
}

const all = [...files(root)]
const shipped = all.filter(path => {
  const rel = relative(root, path)
  return rel.startsWith('packages/') || rel.startsWith('scripts/')
})

for (const path of shipped) {
  const rel = relative(root, path)
  const ext = path.slice(path.lastIndexOf('.'))
  if (!textExtensions.has(ext)) continue
  const text = readFileSync(path, 'utf8')
  if (/\/home\/wal\//.test(text)) errors.push(`${rel}: private home path`)
  if (/127\.0\.0\.1:7890/.test(text)) errors.push(`${rel}: hard-coded proxy default`)
  if (/gpt-6\.2-codex/.test(text)) errors.push(`${rel}: stale model name`)
  if (ext === '.js' || ext === '.mjs') {
    const check = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' })
    if (check.status !== 0) errors.push(`${rel}: ${check.stderr.trim()}`)
  }
  if (ext === '.json') {
    try { JSON.parse(text) } catch (error) { errors.push(`${rel}: ${error.message}`) }
  }
}

const index = readFileSync(join(root, 'packages/delegation-switches/index.js'), 'utf8')
for (const placeholder of ['__AGY_CONFIG__', '__CODEX_CONFIG_SCRIPT__', '__AGY_BIN__', '__AGY_HOME__', '__CODEX_BIN__', '__PROXY_URL__']) {
  if (!index.includes(placeholder)) errors.push(`index.js: missing ${placeholder}`)
}

if (errors.length > 0) {
  console.error('verify-repo failed:\n' + errors.map(line => `  - ${line}`).join('\n'))
  process.exit(1)
}
console.log(`verify-repo ok (${shipped.length} shipped files)`)
