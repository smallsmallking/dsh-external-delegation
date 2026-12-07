import test from 'node:test'
import assert from 'node:assert/strict'
import { policyText, guardToolCall } from '../packages/delegation-switches/lib/policy.js'

test('disabled delegation text forbids both tools', () => {
  const text = policyText(false, false)
  assert.match(text, /currently disabled/i)
  assert.match(text, /subagent_codex/)
  assert.match(text, /subagent_antigravity/)
})

test('enabled delegation text authorizes only the enabled tool', () => {
  const text = policyText(true, false)
  assert.match(text, /authorizes these external subagents/i)
  assert.match(text, /subagent_codex/)
  assert.match(text, /has NOT authorized.*subagent_antigravity/i)
})

test('guard rejects a disabled backend and allows an enabled one', () => {
  assert.equal(guardToolCall('subagent_codex', false, true).info.code, 'EXTERNAL_DELEGATION_DISABLED')
  assert.equal(guardToolCall('subagent_antigravity', true, false).info.code, 'EXTERNAL_DELEGATION_DISABLED')
  assert.equal(guardToolCall('subagent_codex', true, true), undefined)
  assert.equal(guardToolCall('other_tool', false, false), undefined)
})
