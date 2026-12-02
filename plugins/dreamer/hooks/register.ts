import type { Register } from 'claude-code'

import { CHECK_MEMORY, INDEX, TOOL_NAME, checkStore, report } from './check'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.tool.register(CHECK_MEMORY)
    return next(e)
  })

  on('tool.call', { tool: TOOL_NAME }, async ($, e) => {
    const folder = (e as { folder?: unknown }).folder
    if (typeof folder !== 'string' || !folder.startsWith('/')) return { deny: 'Pass folder: the absolute path of the memory folder.' }
    const entries = await $.fs.list(folder).catch(() => undefined)
    if (!entries) return { deny: `There is no folder at ${folder}.` }

    const files = entries.filter(f => f.kind === 'file' && f.name.endsWith('.md'))
    const read = (name: string) => $.fs.read(`${folder}/${name}`).catch(() => undefined)
    const index = files.some(f => f.name === INDEX) ? await read(INDEX) : undefined
    const notes = await Promise.all(
      files.filter(f => f.name !== INDEX).map(async f => ({ file: f.name, text: (await read(f.name)) ?? '' })),
    )
    return { result: report(checkStore(index, notes)) }
  })
}
