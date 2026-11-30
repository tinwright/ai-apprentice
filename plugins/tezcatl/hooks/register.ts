import type { Register } from 'claude-code'

import { SCAN_ENTRY, TOOL_NAME, report } from './scan'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.tool.register(SCAN_ENTRY)
    return next(e)
  })

  // The tezcatl skill scans every entry here before it writes it to the vault.
  on('tool.call', { tool: TOOL_NAME }, (_$, e) => {
    const text = (e as { text?: unknown }).text
    if (typeof text !== 'string') return { deny: 'Pass text: the whole draft entry.' }
    return { result: report(text) }
  })
}
