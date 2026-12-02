import type { Register } from 'claude-code'

import { PLAN_SWEEP, TOOL_NAME, planSweep, report } from './sweep'
import type { Session } from './sweep'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.tool.register(PLAN_SWEEP)
    return next(e)
  })

  // The session-orchestrator skill calls this at the start of every sweep.
  on('tool.call', { tool: TOOL_NAME }, async ($, e) => {
    const { statePath, sessions } = e as { statePath?: unknown; sessions?: unknown }
    if (typeof statePath !== 'string' || !statePath) return { deny: 'Pass statePath: the absolute path to the state file.' }
    if (!Array.isArray(sessions)) return { deny: 'Pass sessions: the list_sessions result.' }
    const text = await $.fs.read(statePath).catch(() => undefined)
    if (typeof text !== 'string') return { deny: `Couldn't read ${statePath}. Run /orchestrate to create it.` }
    return { result: report(planSweep(text, sessions as Session[], new Date())) }
  })
}
