#!/usr/bin/env node
/**
 * Atomically add or remove the two local bundles in a DSH profile manifest.
 *
 * Usage: node update-manifest.mjs <profileDir> install|uninstall <swPath> <acpPath>
 */
import { copyFileSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [profileDir, action, swPath, acpPath] = process.argv.slice(2)
if (!profileDir || !['install', 'uninstall'].includes(action) || !swPath || !acpPath) {
  console.error('usage: update-manifest.mjs <profileDir> install|uninstall <swPath> <acpPath>')
  process.exit(2)
}

const manifestPath = join(profileDir, 'package.json')
if (!existsSync(manifestPath)) {
  console.error(`profile manifest not found: ${manifestPath}`)
  process.exit(3)
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const names = ['@local/dsh-delegation-switches', '@local/dsh-subagent-antigravity-acp']
const links = { '@local/dsh-delegation-switches': swPath, '@local/dsh-subagent-antigravity-acp': acpPath }

manifest.dependencies ??= {}
manifest.dsh ??= {}
manifest.dsh.profile ??= {}
manifest.dsh.profile.bundles ??= []

if (action === 'install') {
  for (const name of names) manifest.dependencies[name] = `link:${links[name]}`
  for (const name of [...names].reverse()) {
    if (!manifest.dsh.profile.bundles.includes(name)) manifest.dsh.profile.bundles.push(name)
  }
} else {
  for (const name of names) delete manifest.dependencies[name]
  manifest.dsh.profile.bundles = manifest.dsh.profile.bundles.filter(name => !names.includes(name))
}

const backup = `${manifestPath}.bak.${Date.now()}`
copyFileSync(manifestPath, backup)
const temp = `${manifestPath}.tmp.${process.pid}`
writeFileSync(temp, JSON.stringify(manifest, null, 2) + '\n')
renameSync(temp, manifestPath)
console.log(`manifest ${action} ok; backup=${backup}`)
