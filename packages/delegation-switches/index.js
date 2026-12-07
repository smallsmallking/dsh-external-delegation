/**
 * Delegation switches: user-controlled authorization for the external Codex and
 * Antigravity subagents, enforcing runtime tool guards and injecting the
 * delegation policy into every agent's prompt.
 *
 * The two switches are volatile Config fields, so the Settings page edits them
 * in place. Model and effort fields are persistent: the Browser reads them
 * through `GET /api/delegation-settings` and writes them through the profile
 * config editor, so the UI never falls back to schema defaults after saving.
 */

import z from '@deepseek-ai/schemastery'
import { execFile, execFileSync, spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { policyText, guardToolCall } from './lib/policy.js'

export const name = 'delegation-switches'
export { policyText, guardToolCall }
const AGY_CONFIG = '__AGY_CONFIG__'
const CODEX_CONFIG_SCRIPT = '__CODEX_CONFIG_SCRIPT__'
const AGY_BIN = '__AGY_BIN__'
const AGY_HOME = '__AGY_HOME__'
const CODEX_BIN = '__CODEX_BIN__'
const PROXY_URL = '__PROXY_URL__'
const NO_PROXY_VALUE = '__NO_PROXY_VALUE__'
const QUOTA_PATH = '/api/delegation-quota'
const SETTINGS_PATH = '/api/delegation-settings'
export const inject = ['systemPrompt', 'tools', 'connection', 'configEditor']

const DEFAULT_SETTINGS = {
  codexModel: 'gpt-6.2-sol',
  codexEffort: 'high',
  antigravityModelId: 'gemini-4-neon-high',
}

export const Config = z.object({
  codexEnabled: z.boolean().default(false).volatile(),
  antigravityEnabled: z.boolean().default(false).volatile(),
  codexModel: z.string().default(DEFAULT_SETTINGS.codexModel),
  codexEffort: z.string().default(DEFAULT_SETTINGS.codexEffort),
  antigravityModelId: z.string().default(DEFAULT_SETTINGS.antigravityModelId),
})

/** Read a possibly volatile config value. */
function read(value) {
  if (value !== null && typeof value === 'object' && typeof value.get === 'function') return value.get()
  return value
}

/** Persist the selected models so the next spawned child reads them at task start. */
function syncModelConfig(config) {
  try {
    writeFileSync(AGY_CONFIG, JSON.stringify({
      antigravityModelId: read(config.antigravityModelId) || DEFAULT_SETTINGS.antigravityModelId,
    }, null, 2) + '\n')
  } catch (error) {
    ctxLoggerWarn('delegation-switches: cannot write antigravity model config: ' + error.message)
  }
  try {
    execFileSync(process.execPath, [CODEX_CONFIG_SCRIPT,
      read(config.codexModel) || DEFAULT_SETTINGS.codexModel,
      read(config.codexEffort) || DEFAULT_SETTINGS.codexEffort,
    ], { env: minimalEnv(process.env.HOME, ['CODEX_HOME', 'CODEX_CONFIG_PATH']), stdio: 'pipe', timeout: 10000 })
  } catch (error) {
    ctxLoggerWarn('delegation-switches: cannot update codex config: ' + (error.stderr?.toString() || error.message))
  }
}

function ctxLoggerWarn(message) {
  try { process.stderr.write(message + '\n') } catch { /* ignore */ }
}

/** Only the variables a CLI legitimately needs; secrets are not forwarded. */
function minimalEnv(home, extra = []) {
  const allowed = [
    'PATH', 'LANG', 'LC_ALL', 'LC_CTYPE', 'TERM', 'TZ', 'USER', 'LOGNAME',
    'TMPDIR', 'NODE_EXTRA_CA_CERTS', 'SSL_CERT_FILE', 'SSL_CERT_DIR', ...extra,
  ]
  const out = {}
  for (const key of allowed) {
    if (process.env[key] !== undefined) out[key] = process.env[key]
  }
  if (home !== undefined) out.HOME = home
  if (PROXY_URL) {
    out.HTTP_PROXY = PROXY_URL
    out.HTTPS_PROXY = PROXY_URL
    out.NO_PROXY = NO_PROXY_VALUE
  }
  return out
}

/** Map an internal failure to a stable, non-sensitive code and message. */
function classifyError(error) {
  const text = String(error?.message ?? error ?? '')
  if (error?.code === 'ENOENT' || /not found/i.test(text)) {
    return { code: 'BINARY_NOT_FOUND', message: 'The CLI binary was not found on this machine.' }
  }
  if (/timeout/i.test(text)) return { code: 'TIMEOUT', message: 'The quota request timed out.' }
  if (/not logged|auth|unauthorized|401/i.test(text)) {
    return { code: 'AUTH_REQUIRED', message: 'The backend is not signed in.' }
  }
  if (/no rate-limit|empty|no quota/i.test(text)) {
    return { code: 'EMPTY_QUOTA', message: 'The backend returned no quota windows.' }
  }
  if (/exited|exit/i.test(text)) {
    return { code: 'PROCESS_FAILED', message: 'The quota helper exited unexpectedly.' }
  }
  return { code: 'INVALID_RESPONSE', message: 'The backend returned an unreadable quota response.' }
}

function clampPercent(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return null
  return Math.min(100, Math.max(0, Math.round(n * 10) / 10))
}

function isoFromEpoch(seconds) {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds)) return null
  const date = new Date(seconds * 1000)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/**
 * Run `agy usage --json` in the host and return a bounded, structured snapshot.
 * Never forwards shell text to the client — only parsed quota fractions.
 */
async function readAgyQuota() {
  return await new Promise((resolve, reject) => {
    execFile(AGY_BIN, ['usage', '--json'],
      { env: minimalEnv(AGY_HOME), timeout: 20000, maxBuffer: 256 * 1024 },
      (error, stdout) => {
        if (error) return reject(error)
        try {
          const parsed = JSON.parse(stdout)
          const groups = parsed?.command?.data?.groups ?? []
          const buckets = []
          for (const group of groups) {
            for (const bucket of group.buckets ?? []) {
              const remaining = typeof bucket.remaining_fraction === 'number'
                ? clampPercent(bucket.remaining_fraction * 100) : null
              buckets.push({
                group: group.name,
                name: bucket.name,
                remaining,
                resetTime: bucket.reset_time ?? null,
              })
            }
          }
          if (buckets.length === 0) throw new Error('empty quota')
          resolve({ ok: true, buckets, fetchedAt: new Date().toISOString() })
        } catch (parseError) {
          reject(parseError)
        }
      },
    )
  })
}

/**
 * Read Codex quota via the app-server JSON-RPC `account/rateLimits/read` method.
 * Spawns `codex app-server --stdio`, completes the JSON-RPC 2.0 handshake, then
 * reads limits. `rateLimits` and `rateLimitsByLimitId` are merged by limit id so
 * the same window is never reported twice.
 */
async function readCodexQuota() {
  return await new Promise((resolve, reject) => {
    const child = spawn(CODEX_BIN, ['app-server', '--stdio'], {
      env: minimalEnv(process.env.HOME, ['CODEX_HOME', 'XDG_CONFIG_HOME', 'XDG_CACHE_HOME', 'XDG_DATA_HOME']),
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    let buffer = ''
    let stderr = ''
    let settled = false
    const finish = (value, error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      try { child.kill() } catch { /* ignore */ }
      if (error) {
        ctxLoggerWarn('delegation-switches: codex quota: ' + String(error?.message ?? error))
        reject(error)
      } else {
        resolve(value)
      }
    }
    const timer = setTimeout(() => finish(null, new Error('codex quota timeout')), 20000)
    const send = (o) => { try { child.stdin.write(JSON.stringify(o) + '\n') } catch { /* gone */ } }
    child.stderr.on('data', (chunk) => {
      if (stderr.length < 4096) stderr += chunk.toString()
    })
    child.stdout.on('data', (chunk) => {
      buffer += chunk.toString()
      let idx
      while ((idx = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, idx + 1)
        buffer = buffer.slice(idx + 1)
        let msg
        try { msg = JSON.parse(line) } catch { continue }
        if (!msg || typeof msg !== 'object') continue
        if (msg.id === 1) {
          if (msg.error) {
            finish(null, new Error('initialize failed'))
            return
          }
          send({ jsonrpc: '2.0', method: 'initialized', params: {} })
          send({ jsonrpc: '2.0', method: 'account/rateLimits/read', id: 2, params: {} })
        } else if (msg.id === 2) {
          if (msg.error) {
            finish(null, new Error('codex rate limits failed'))
            return
          }
          const result = msg.result ?? {}
          const byId = new Map()
          if (result.rateLimits) byId.set(result.rateLimits.limitId || 'codex', result.rateLimits)
          if (result.rateLimitsByLimitId && typeof result.rateLimitsByLimitId === 'object') {
            for (const [id, snap] of Object.entries(result.rateLimitsByLimitId)) {
              if (!snap) continue
              const limitId = snap.limitId || id
              const previous = byId.get(limitId)
              byId.set(limitId, {
                primary: snap.primary ?? previous?.primary,
                secondary: snap.secondary ?? previous?.secondary,
              })
            }
          }
          const buckets = []
          for (const [id, snap] of byId) {
            for (const [key, fallback] of [['primary', '5-hour'], ['secondary', 'Weekly']]) {
              const w = snap[key]
              if (Number.isFinite(w?.usedPercent)) {
                const minutes = w.windowDurationMins
                let label = fallback
                if (minutes === 10080) label = 'Weekly'
                else if (minutes > 0) label = minutes % 60 === 0 ? `${minutes / 60}-hour` : `${minutes}-minute`
                buckets.push({
                  group: 'Codex',
                  name: `${id === 'codex' ? '' : id + ' '}${label}`.trim(),
                  remaining: clampPercent(100 - w.usedPercent),
                  usedPercent: clampPercent(w.usedPercent),
                  resetTime: isoFromEpoch(w.resetsAt),
                })
              }
            }
          }
          if (buckets.length === 0) {
            finish(null, new Error('empty quota'))
            return
          }
          finish({ ok: true, buckets, fetchedAt: new Date().toISOString() }, null)
        }
      }
    })
    child.stdin.on('error', (error) => finish(null, error))
    child.on('error', (e) => finish(null, e))
    child.on('close', (code) => {
      if (!settled) finish(null, new Error(`codex app-server exited with ${code}: ${stderr.trim().slice(0, 200)}`))
    })
    send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { clientInfo: { name: 'dsh', version: '1.0' } } })
  })
}

const QUOTA_TTL_MS = 30_000
const QUOTA_BACKOFF_MS = 10_000

let quotaCache = null
let quotaInflight = null

async function fetchFreshQuota() {
  const [agy, codex] = await Promise.all([
    readAgyQuota().catch(error => ({ ok: false, ...classifyError(error) })),
    readCodexQuota().catch(error => ({ ok: false, ...classifyError(error) })),
  ])
  const payload = { ok: true, agy, codex, fetchedAt: new Date().toISOString() }
  quotaCache = { payload, expiresAt: Date.now() + (agy.ok || codex.ok ? QUOTA_TTL_MS : QUOTA_BACKOFF_MS) }
  return payload
}

async function getQuota(force) {
  if (quotaInflight !== null) return quotaInflight
  if (!force && quotaCache !== null && Date.now() < quotaCache.expiresAt) {
    return quotaCache.payload
  }
  const pending = fetchFreshQuota().finally(() => {
    if (quotaInflight === pending) quotaInflight = null
  })
  quotaInflight = pending
  return pending
}

function effectiveSettings(config) {
  return {
    codexModel: read(config.codexModel) || DEFAULT_SETTINGS.codexModel,
    codexEffort: read(config.codexEffort) || DEFAULT_SETTINGS.codexEffort,
    antigravityModelId: read(config.antigravityModelId) || DEFAULT_SETTINGS.antigravityModelId,
  }
}

function settingsResponse(payload, status = 200) {
  return Response.json(payload, { status, headers: { 'cache-control': 'no-store' } })
}

export function apply(ctx, config) {
  const isCodexEnabled = () => read(config.codexEnabled) === true
  const isAntigravityEnabled = () => read(config.antigravityEnabled) === true

  syncModelConfig(config)

  ctx.effect(() => ctx.connection.fetch.register({
    path: QUOTA_PATH,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async (request) => {
      const force = new URL(request.url, 'http://localhost').searchParams.get('force') === '1'
      const payload = await getQuota(force)
      return new Response(JSON.stringify(payload), {
        status: 200,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      })
    },
  }), 'delegation-switches: quota route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: SETTINGS_PATH,
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    fetch: async (request) => {
      if (request.method === 'GET') {
        return settingsResponse({ ok: true, settings: effectiveSettings(config) })
      }
      let input
      try { input = await request.json() } catch { input = null }
      if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length === 0) {
        return settingsResponse({ ok: false, code: 'BAD_INPUT', message: 'Invalid request body.' }, 400)
      }
      const patch = {}
      for (const [key, value] of Object.entries(input)) {
        const validValue = key === 'antigravityModelId' ? /^[a-z0-9-]{1,64}$/ : /^[A-Za-z0-9._-]{1,64}$/
        if (!Object.hasOwn(DEFAULT_SETTINGS, key) || typeof value !== 'string' || !validValue.test(value)) {
          return settingsResponse({ ok: false, code: 'BAD_VALUE', message: 'Invalid setting value.' }, 400)
        }
        patch[key] = value
      }
      try {
        const editor = ctx.configEditor
        const entry = editor.entries().find(row => row.options.id === name)
        if (entry === undefined) {
          return settingsResponse({ ok: false, code: 'NO_ENTRY', message: 'Plugin entry not found.' }, 404)
        }
        let next
        await editor.edit(entry, (current, inherited) => {
          next = { ...inherited, ...current, ...patch }
          return next
        })
        return settingsResponse({ ok: true, settings: effectiveSettings(entry.fiber?.effectiveConfig ?? next) })
      } catch (error) {
        ctxLoggerWarn('delegation-switches: settings edit failed: ' + String(error?.message ?? error))
        return settingsResponse({ ok: false, code: 'SAVE_FAILED', message: 'The profile rejected the change.' }, 500)
      }
    },
  }), 'delegation-switches: settings route')

  ctx.systemPrompt.context({
    name: 'delegation-switches',
    order: 9000,
    required: true,
    text: () => policyText(isCodexEnabled(), isAntigravityEnabled()),
  })

  ctx.tools.guard(({ name: toolName }) =>
    guardToolCall(toolName, isCodexEnabled(), isAntigravityEnabled()),
  )
}
