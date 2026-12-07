#!/usr/bin/env node
/**
 * Copy a bundle source tree into a staging directory and render placeholders.
 *
 * Usage: node render-bundle.mjs <srcRoot> <destRoot> <varsJson>
 * varsJson keys: NODE_BIN, AGY_BIN, CODEX_BIN, AGY_HOME, AGY_CONFIG,
 *                CODEX_CONFIG_SCRIPT, ACP_WRAPPER, PROXY_URL, PROXY_ENV_LINES
 */
import { cpSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const [srcRoot, destRoot, varsJson] = process.argv.slice(2)
if (!srcRoot || !destRoot || !varsJson) {
  console.error('usage: render-bundle.mjs <srcRoot> <destRoot> <varsJson>')
  process.exit(2)
}

let vars
try {
  vars = JSON.parse(varsJson)
} catch {
  console.error('varsJson is not valid JSON')
  process.exit(2)
}

cpSync(srcRoot, destRoot, { recursive: true })

const textExtensions = new Set(['.js', '.mjs', '.yml', '.yaml', '.json', '.md'])
function* files(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) yield* files(path)
    else yield path
  }
}

for (const path of files(destRoot)) {
  const ext = path.slice(path.lastIndexOf('.'))
  if (!textExtensions.has(ext)) continue
  let text = readFileSync(path, 'utf8')
  for (const [key, value] of Object.entries(vars)) {
    text = text.split(`__${key}__`).join(String(value ?? ''))
  }
  if (!vars.PROXY_URL) {
    text = text.replace(/^[ \t]*__PROXY_ENV_LINES__[ \t]*$/gm, '')
  }
  writeFileSync(path, text)
}

const remaining = []
for (const path of files(destRoot)) {
  const text = readFileSync(path, 'utf8')
  const match = text.match(/__[A-Z][A-Z0-9_]*__/)
  if (match) remaining.push(`${relative(destRoot, path)}: ${match[0]}`)
}
if (remaining.length > 0) {
  console.error('unrendered placeholders:\n' + remaining.join('\n'))
  process.exit(3)
}
console.log(`rendered ${relative(process.cwd(), destRoot) || destRoot}`)
