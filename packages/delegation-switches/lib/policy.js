/**
 * Pure policy helpers: the injected delegation policy and the runtime guard.
 * Kept dependency-free so tests can import this module without the DSH host.
 */

/**
 * Build the injected policy text from the live switch values.
 * Explicit authorization is the only way a backend becomes usable.
 */
export function policyText(codexEnabled, antigravityEnabled) {
  const allowed = []
  const denied = []
  if (codexEnabled) allowed.push('`subagent_codex`')
  else denied.push('`subagent_codex`')
  if (antigravityEnabled) allowed.push('`subagent_antigravity`')
  else denied.push('`subagent_antigravity`')

  const header = allowed.length === 0
    ? 'External delegation is currently disabled by the user: do not call `subagent_codex` or `subagent_antigravity`; carry out the work directly.'
    : `The user authorizes these external subagents: ${allowed.join(', ')}.`
  const deniedLine = denied.length === 0
    ? ''
    : `\nThe user has NOT authorized ${denied.join(', ')}; never call those tools.`

  return `${header}${deniedLine}

Delegation is optional, never the default. Judge every task first; most requests should be handled directly.

Delegate only when at least one condition holds:
- the subtask is self-contained — everything it needs fits in one prompt, with no context hidden in this conversation;
- it can run in parallel with the main line without blocking it;
- it is read-only or otherwise low-risk: no file edits, no configuration changes, no package installs, no service restarts, no spending, no outbound messages;
- this conversation's context is already long, and a fresh independent context is cheaper.

Do not delegate when any condition holds:
- the task needs this conversation's implicit context, or needs the user to decide something;
- it would produce side effects;
- it is one small step whose delegation overhead exceeds the benefit;
- it needs interactive login, approval, or repeated back-and-forth.

Routing: prefer \`subagent_antigravity\` for read-only verification and evidence gathering; prefer \`subagent_codex\` for independent code review or Codex-specific capability; use the built-in \`subagent\` when the child must inherit this conversation.

Every external child starts with no memory of this conversation: write a complete self-contained task, state the read-only constraint, and say exactly what result must come back.`
}

/**
 * Enforce switch authorization at tool dispatch time so disabled external
 * subagents cannot be called even if the model ignores the system prompt.
 */
export function guardToolCall(toolName, codexEnabled, antigravityEnabled) {
  if (toolName === 'subagent_codex' && !codexEnabled) {
    return {
      reason: 'External delegation to `subagent_codex` is disabled by the user. Carry out the work directly without calling `subagent_codex`.',
      info: { name: 'ExternalDelegationDisabled', code: 'EXTERNAL_DELEGATION_DISABLED' },
    }
  }
  if (toolName === 'subagent_antigravity' && !antigravityEnabled) {
    return {
      reason: 'External delegation to `subagent_antigravity` is disabled by the user. Carry out the work directly without calling `subagent_antigravity`.',
      info: { name: 'ExternalDelegationDisabled', code: 'EXTERNAL_DELEGATION_DISABLED' },
    }
  }
  return undefined
}
