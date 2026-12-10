import { expect, test } from 'claude-code/testing'

import { TOOL_NAME, parseState, planSweep, report } from './sweep'

const A = 'local_aaaaaaaa-0000-0000-0000-000000000001'
const B = 'local_bbbbbbbb-0000-0000-0000-000000000002'
const C = 'local_cccccccc-0000-0000-0000-000000000003'
const D = 'local_dddddddd-0000-0000-0000-000000000004'
const E = 'local_eeeeeeee-0000-0000-0000-000000000005'
const GONE = 'local_99999999-0000-0000-0000-000000000009'

const STATE = `# Session sweep state

Last sweep: 2026-12-02 14:07

## Waiting on Alex

- ${B} | example/repo#12 | approve the fix, or say "post it" | 2026-12-01
- ${GONE} | old ticket | rotate the token | 2026-11-28

## Watching, nothing needed from Alex

- ${A} | docs refresh | Copilot clean

## Parked

- ${C} | long rebase | 2026-12-10
- ${E} | spike | 2026-12-01

## Last seen activity

- ${A} | 2026-12-02T13:00:00Z
- ${B} | 2026-12-02T12:00:00Z
- ${C} | 2026-12-01T09:00:00Z
- ${E} | 2026-11-30T09:00:00Z (latest run)
`

const NOW = new Date('2026-12-02T15:07:00Z')

const SESSIONS = [
  { sessionId: A, title: 'Docs refresh', lastActivityAt: '2026-12-02T14:55:00Z' },
  { sessionId: B, title: 'Fix the login bug', lastActivityAt: '2026-12-02T12:00:00Z' },
  { sessionId: C, title: 'Long rebase', lastActivityAt: '2026-12-02T15:00:00Z' },
  { sessionId: D, title: 'New spike', lastActivityAt: '2026-12-02T15:01:00Z' },
  { sessionId: E, title: 'Spike', lastActivityAt: '2026-11-30T09:00:00Z' },
]

test('the state file gives last seen times, who is waiting and what is parked', () => {
  const state = parseState(STATE)
  expect(state.lastSeen.get(E)).toBe('2026-11-30T09:00:00Z')
  expect([...state.waiting]).toEqual([B, GONE])
  expect(state.parked.get(C)).toBe('2026-12-10')
})

test('new, moved and waiting sessions are read; parked ones until their date are skipped', () => {
  const plan = planSweep(STATE, SESSIONS, NOW)
  expect(plan.read.map(r => [r.session.sessionId, r.why])).toEqual([
    [A, 'moved'],
    [B, 'waiting'],
    [D, 'new'],
  ])
  expect(plan.parked.map(p => p.session.sessionId)).toEqual([C])
  expect(plan.unchanged.map(s => s.sessionId)).toEqual([E])
  expect(plan.gone).toEqual([GONE])
})

test('a park with no date holds until the user lifts it', () => {
  const state = STATE.replace('| 2026-12-10', '| until Alex says')
  expect(planSweep(state, SESSIONS, new Date('2027-06-01T00:00:00Z')).parked.map(p => p.until)).toEqual(['until Alex says'])
})

test('archived or unlisted sessions count as gone and keep their old last-seen time', () => {
  const plan = planSweep(STATE, SESSIONS.map(s => (s.sessionId === A ? { ...s, isArchived: true } : s)), NOW)
  expect(plan.gone).toContain(A)
  expect(plan.lastSeenSection).toContain(`- ${A} | 2026-12-02T13:00:00Z`)
  expect(plan.lastSeenSection).toContain(`- ${D} | 2026-12-02T15:01:00Z`)
})

test('an empty state file reads every session once', () => {
  const plan = planSweep('# Session sweep state\n', SESSIONS, NOW)
  expect(plan.read.every(r => r.why === 'new')).toBe(true)
  expect(plan.read).toHaveLength(SESSIONS.length)
})

test('the report links each session to read and ends with the section to write back', () => {
  const text = report(planSweep(STATE, SESSIONS, NOW))
  expect(text).toContain(`- [New spike](#${D}): new`)
  expect(text).toContain('Unchanged: 1.')
  expect(text.trimEnd().endsWith(`- ${E} | 2026-11-30T09:00:00Z`)).toBe(true)
})

test('plan_sweep reads the state file through the engine', async ($, on) => {
  on('tool.register', (_, e) => ({ value: { tool: `mcp__session-orchestrator__${e.name}` } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  // The tool reads today's date, so the parked session's date here is one that never comes.
  const state = STATE.replace('| 2026-12-10', '| 9999-12-31')
  on('fs.read', (_$, e) =>
    (e.path === '/state.md' ? { value: state } : { deny: 'no such file' }) as never,
  )
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true } as never)

  const r = await $.tool.call({ tool: TOOL_NAME, statePath: '/state.md', sessions: SESSIONS } as never)
  expect(String(r.result)).toContain('Read with list_events (3):')

  const missing = await $.tool.call({ tool: TOOL_NAME, statePath: '/nope.md', sessions: [] } as never)
  expect(missing.deny).toContain('Run /orchestrate')

  const bad = await $.tool.call({ tool: TOOL_NAME, statePath: '/state.md' } as never)
  expect(bad.deny).toContain('Pass sessions')
})
