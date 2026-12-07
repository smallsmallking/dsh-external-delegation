#!/usr/bin/env node
/**
 * agy ACP wrapper: sits between DSH's dsh-subagent-acp and the real `agy acp`.
 * Transparently forwards stdin/stdout, and after `session/new` returns, injects
 * session/set_model so the chosen model+effort apply at the moment the task starts.
 * Reads config from a JSON file (path via argv[2]); missing/invalid config = pass-through.
 */
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'

const REAL = '__AGY_BIN__'
const CONFIG = process.argv[2] || '__AGY_CONFIG__'

let modelId = null
try {
  const cfg = JSON.parse(readFileSync(CONFIG, 'utf8'))
  if (cfg && typeof cfg.antigravityModelId === 'string' && /^[a-z0-9-]+$/.test(cfg.antigravityModelId)) {
    modelId = cfg.antigravityModelId
  }
} catch { /* no config -> pass through */ }

const child = spawn(REAL, ['acp', ...process.argv.slice(3)], {
  stdio: ['pipe', 'pipe', 'inherit'],
  env: process.env,
})

// We parse the line-delimited JSON-RPC stream on stdout, inject set_model after
// session/new, and forward every original line unchanged to our stdout.
let buffer = ''
let injectedFor = new Set()
const injectedIds = new Set()

child.stdout.on('data', (chunk) => {
  buffer += chunk.toString()
  let idx
  while ((idx = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, idx + 1)
    buffer = buffer.slice(idx + 1)
    let msg = null
    try { msg = JSON.parse(line) } catch { /* not JSON */ }
    // Swallow responses to our own injected requests; DSH never sent them.
    if (msg && msg.id !== undefined && injectedIds.has(msg.id)) continue
    process.stdout.write(line)
    if (!modelId) continue
    try {
      // session/new success response
      if (msg && msg.id !== undefined && msg.result && msg.result.sessionId && !injectedFor.has(msg.id)) {
        injectedFor.add(msg.id)
        const sid = msg.result.sessionId
        const req = {
          jsonrpc: '2.0',
          id: 900000 + msg.id,
          method: 'session/set_model',
          params: { sessionId: sid, modelId },
        }
        injectedIds.add(req.id)
        child.stdin.write(JSON.stringify(req) + '\n')
      }
    } catch { /* not JSON: ignore */ }
  }
})
child.stdout.on('end', () => { if (buffer) process.stdout.write(buffer) })

process.stdin.on('data', (chunk) => child.stdin.write(chunk))
process.stdin.on('end', () => child.stdin.end())

child.on('exit', (code, signal) => {
  process.stdout.end()
  process.exit(code === null ? (signal ? 1 : 0) : code)
})
