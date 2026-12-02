import { expect, test } from 'claude-code/testing'

import { TOOL_NAME, checkStore, frontmatter, report } from './check'

// Built from pieces so this file never holds anything that looks like a real token.
const fakeGithubToken = 'gh' + 'p_' + 'a1'.repeat(18)

const note = (name: string, type: string, body = '') =>
  `---\nname: ${name}\ndescription: one line about ${name}\nmetadata:\n  type: ${type}\n---\n\n${body}\n`

const FEEDBACK = note(
  'short-replies',
  'feedback',
  'Keep replies short.\n\n**Why:** they read on a phone.\n\n**How to apply:** lead with the answer.\n\n**Evidence:** "shorter please" (session 0b6c3a52, 2026-11-30)',
)
const USER = note('learning-french', 'user', 'Learning French.')
const INDEX_TEXT = '- [Short replies](short-replies.md) — lead with the answer\n- [French](learning-french.md) — learning\n'
const GOOD = [
  { file: 'short-replies.md', text: FEEDBACK },
  { file: 'learning-french.md', text: USER },
]

test('frontmatter reads name, description and a nested type', () => {
  expect(frontmatter(FEEDBACK)).toEqual({ name: 'short-replies', description: 'one line about short-replies', type: 'feedback' })
  expect(frontmatter('no frontmatter here')).toBeUndefined()
})

test('a tidy store has no problems, and counts types and evidence', () => {
  const check = checkStore(INDEX_TEXT, GOOD)
  expect(check.problems).toEqual([])
  expect(check).toMatchObject({ notes: 2, indexLines: 2, withEvidence: 1, byType: { feedback: 1, user: 1 } })
  expect(report(check)).toBe('2 notes (1 feedback, 1 user), 1 with evidence; MEMORY.md has 2 lines.\nNo problems.')
})

test('note problems: name, type, missing why, no frontmatter', () => {
  const check = checkStore('- [a](a.md)\n- [b](b.md)\n- [c](c.md)\n', [
    { file: 'a.md', text: note('not-a', 'user') },
    { file: 'b.md', text: note('b', 'feedback', 'Do this.') },
    { file: 'c.md', text: 'just text' },
  ])
  expect(check.problems).toEqual([
    { file: 'a.md', problem: `name is "not-a", not the file's name` },
    { file: 'b.md', problem: 'a feedback or project note without **Why:** and **How to apply:**' },
    { file: 'c.md', problem: 'no frontmatter' },
  ])
})

test('index problems: dangling link, unlisted note, too long, missing', () => {
  const long = Array.from({ length: 41 }, (_, i) => `- [n${i}](short-replies.md)`).join('\n') + '\n- [gone](gone.md)'
  const check = checkStore(long, GOOD)
  expect(check.problems).toEqual([
    { file: 'MEMORY.md', problem: `lists gone.md, which doesn't exist` },
    { file: 'learning-french.md', problem: 'not listed in MEMORY.md' },
    { file: 'MEMORY.md', problem: '42 lines, over 40' },
  ])
  expect(checkStore(undefined, []).problems).toEqual([{ file: 'MEMORY.md', problem: 'missing' }])
})

test('a secret in a note is named by line and kind, never repeated', () => {
  const text = report(checkStore('- [x](x.md)\n', [{ file: 'x.md', text: note('x', 'reference', `token ${fakeGithubToken}`) }]))
  expect(text).toContain('- x.md: line 8 looks like a GitHub token')
  expect(text).not.toContain(fakeGithubToken)
})

test('a nested name does not replace the note name, and index links may carry ./ or #', () => {
  const nested = '---\nname: a\ndescription: d\nmetadata:\n  type: user\n  name: other\n---\n'
  expect(frontmatter(nested)).toEqual({ name: 'a', description: 'd', type: 'user' })
  expect(checkStore('- [a](./a.md)\n- [b](b.md#why)\n', [
    { file: 'a.md', text: nested },
    { file: 'b.md', text: note('b', 'user') },
  ]).problems).toEqual([])
})

test('a secret in MEMORY.md is caught too', () => {
  expect(checkStore(`- [x](x.md) — ${fakeGithubToken}\n`, [{ file: 'x.md', text: note('x', 'user') }]).problems).toEqual([
    { file: 'MEMORY.md', problem: 'line 1 looks like a GitHub token' },
  ])
})

test('check_memory reads a folder through the engine', async ($, on) => {
  const files: Record<string, string> = { 'MEMORY.md': INDEX_TEXT, 'short-replies.md': FEEDBACK, 'learning-french.md': USER }
  on('tool.register', (_, e) => ({ value: { tool: `mcp__dreamer__${e.name}` } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.list', (_, e) =>
    e.path === '/mem'
      ? { value: [...Object.keys(files), 'notes.txt'].map(name => ({ name, kind: 'file', size: 1, mtimeMs: 0, isLink: false })) }
      : { deny: 'ENOENT' },
  )
  on('fs.read', (_, e) => ({ value: files[e.path.replace('/mem/', '')] }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const ok = await $.tool.call({ tool: TOOL_NAME, folder: '/mem' } as never)
  expect(String(ok.result)).toContain('2 notes (1 feedback, 1 user)')
  expect(String(ok.result)).toContain('No problems.')

  expect((await $.tool.call({ tool: TOOL_NAME, folder: 'mem' } as never)).deny).toContain('absolute path')
  expect((await $.tool.call({ tool: TOOL_NAME, folder: '/nowhere' } as never)).deny).toContain('no folder')
})
