import { expect, test } from 'claude-code/testing'

import { TOOL_NAME, report, scan } from './scan'

// Built from pieces so this file never holds anything that looks like a real token.
const fakeGithubToken = 'gh' + 'p_' + 'a1'.repeat(18)
const fakeAwsKey = 'AK' + 'IA' + 'ABCDEFGHIJKLMNOP'

const CLEAN = [
  '---',
  'date: 2026-11-30',
  'sessions: [0b6c3a52-1f7e-4c1a-9d2e-7a8b9c0d1e2f]',
  '---',
  'I spent the morning on the password reset flow with Alex. I guessed the token lived in a cookie;',
  'it was in local storage, and I should have read the auth module before saying so.',
  'The reset form asks for a password: it rejected the old one.',
].join('\n')

test('an ordinary entry is clean, even when it talks about passwords and tokens', () => {
  expect(scan(CLEAN)).toEqual([])
  expect(report(CLEAN)).toBe('Clean: no secrets found.')
})

test('tokens, keys and credentials are caught with their line', () => {
  const text = [
    'fine',
    `I pasted ${fakeGithubToken} into the shell`,
    `key ${fakeAwsKey}`,
    'postgres://admin:hunter2@db.example.com/app',
    'api_key = abc123def456',
  ].join('\n')
  expect(scan(text)).toEqual([
    { line: 2, kind: 'a GitHub token' },
    { line: 3, kind: 'an AWS access key' },
    { line: 4, kind: 'credentials in a URL' },
    { line: 5, kind: 'a secret assignment' },
  ])
})

test('the report names lines and kinds, never the secret', () => {
  const text = report(`access_token: ${fakeGithubToken}`)
  expect(text).toContain('Blocked: 2 possible secrets.')
  expect(text).toContain('- line 1: looks like a GitHub token')
  expect(text).not.toContain(fakeGithubToken)
})

test('scan_entry answers through the engine', async ($, on) => {
  on('tool.register', (_, e) => ({ value: { tool: `mcp__tezcatl__${e.name}` } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const clean = await $.tool.call({ tool: TOOL_NAME, text: CLEAN } as never)
  expect(String(clean.result)).toBe('Clean: no secrets found.')

  const blocked = await $.tool.call({ tool: TOOL_NAME, text: `see ${fakeAwsKey}` } as never)
  expect(String(blocked.result)).toContain('looks like an AWS access key')

  const bad = await $.tool.call({ tool: TOOL_NAME } as never)
  expect(bad.deny).toContain('Pass text')
})
