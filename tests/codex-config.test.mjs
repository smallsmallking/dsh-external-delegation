import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const bin = new URL('../packages/delegation-switches/bin/codex-config.mjs', import.meta.url).pathname

function run(configPath, model, effort) {
  return execFileSync(process.execPath, [bin, model, effort], {
    env: { ...process.env, CODEX_CONFIG_PATH: configPath },
    encoding: 'utf8',
  })
}

test('creates a missing config file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'codex-config-'))
  const file = join(dir, 'config.toml')
  run(file, 'gpt-6.2-astra', 'high')
  const text = readFileSync(file, 'utf8')
  assert.match(text, /^model = "gpt-6\.2-astra"/m)
  assert.match(text, /^model_reasoning_effort = "high"/m)
})

test('updates only top-level keys and preserves tables', () => {
  const dir = mkdtempSync(join(tmpdir(), 'codex-config-'))
  const file = join(dir, 'config.toml')
  writeFileSync(file, 'model = "old"\nmodel_reasoning_effort = "low"\n\n[profiles.foo]\nmodel = "keep"\n')
  run(file, 'gpt-6.2-sol', 'medium')
  const text = readFileSync(file, 'utf8')
  assert.match(text, /^model = "gpt-6\.2-sol"/m)
  assert.match(text, /^model_reasoning_effort = "medium"/m)
  assert.match(text, /\[profiles\.foo\]\nmodel = "keep"/)
})
