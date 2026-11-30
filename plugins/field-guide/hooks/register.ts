import type { Register } from 'claude-code'

import { CHECK_PAGE, TOOL_NAME, report } from './page'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.tool.register(CHECK_PAGE)
    return next(e)
  })

  // The field-guide skill runs this on its page file before it publishes.
  on('tool.call', { tool: TOOL_NAME }, async ($, e) => {
    const path = (e as { path?: unknown }).path
    if (typeof path !== 'string' || !path) return { deny: 'Pass path: the absolute path to the page file.' }
    const html = await $.fs.read(path).catch(() => undefined)
    if (typeof html !== 'string') return { deny: `Couldn't read ${path}.` }
    return { result: report(path, html) }
  })
}
