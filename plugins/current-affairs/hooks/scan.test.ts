import { expect, mock, test, type TestBody } from 'claude-code/testing'

import type { WorkSession } from '../types'
import { isLeaseLive } from './lease'
import { summarize } from './summarize'

const NOW = 100 * 86_400_000
const MTIME = NOW - 60_000
const LONG = 5 * 1024 * 1024
const FOLDER = '/home/.claude/projects/-w-repo-a'
const TRANSCRIPT = [
  { type: 'user', cwd: '/w/repo-a', timestamp: '1970-04-10T23:00:00.000Z', gitBranch: 'feature-a', message: { content: 'Add the export button' } },
  { type: 'assistant', timestamp: '1970-04-10T23:01:00.000Z', message: { id: 'm1', model: 'claude-sonnet-5-5', usage: { input_tokens: 10, output_tokens: 5 } } },
]
  .map(record => JSON.stringify(record))
  .join('\n')
const SUMMARY = summarize(TRANSCRIPT)

type World = { long: string[]; store?: Record<string, unknown>; refuses?: true; jqTakesMs?: number }

// A projects folder holding `long` transcripts over the read limit, and what jq was asked to run.
async function scanOnce($: Parameters<TestBody>[0], on: Parameters<TestBody>[1], world: World) {
  const jqRuns: string[] = []
  let inFlight = 0
  let mostInFlight = 0
  const clock = mock.clock(on, { now: NOW })
  mock.env(on, { HOME: '/home' })
  const stored: Record<string, unknown> = { ...world.store }
  for (const key of world.refuses ? [] : ['scanLease', 'summaries.v5']) {
    on('store.set', { key }, async (_, e, next) => {
      const answer = await next(e)
      if (!answer || (answer as { isSet?: boolean }).isSet !== false) stored[e.key] = e.value
      return answer
    })
  }
  if (world.refuses) on('store.set', { key: 'scanLease' }, () => ({ deny: 'the store is locked' }))
  mock.store(on, world.store)
  const state: Record<string, unknown> = {}
  on('state.set', async (_, e, next) => {
    if (e.plugin === 'current-affairs') state[e.key] = e.value
    return next(e)
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  on('session.usage', () => ({ deny: 'no reading yet' }))
  on('fs.list', (_, e) => {
    if (e.path === '/home/.claude/projects') return { value: [{ name: '-w-repo-a', kind: 'dir', size: 0, mtimeMs: MTIME, isLink: false }] }
    if (e.path === FOLDER) return { value: world.long.map(id => ({ name: `${id}.jsonl`, kind: 'file', size: LONG, mtimeMs: MTIME, isLink: false })) }
    return { deny: 'ENOENT' }
  })
  on('process.run', async (_, e) => {
    if (e.argv[0] !== 'jq') return { value: { exitCode: 1, stdout: '', stderr: '' } as never }
    jqRuns.push(String(e.argv.at(-1)))
    mostInFlight = Math.max(mostInFlight, ++inFlight)
    if (world.jqTakesMs) await clock.sleep(world.jqTakesMs)
    else for (let turn = 0; turn < 20; turn++) await Promise.resolve()
    inFlight -= 1
    return { value: { exitCode: 0, stdout: JSON.stringify(SUMMARY), stderr: '' } as never }
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  if (world.jqTakesMs) await clock.advance(world.jqTakesMs)
  return { jqRuns, mostInFlight, sessions: (state.sessions ?? []) as WorkSession[], stored, scannedAtMs: state.scannedAtMs, hasList: 'sessions' in state }
}

test('a claim is live until its time, and anything else in its place is free to take', () => {
  expect(isLeaseLive({ untilMs: 11 }, 10)).toBe(true)
  expect(isLeaseLive({ untilMs: 10 }, 10)).toBe(false)
  expect(isLeaseLive(undefined, 10)).toBe(false)
  expect(isLeaseLive({ untilMs: '11' }, 10)).toBe(false)
  expect(isLeaseLive('held', 10)).toBe(false)
})

test('while another session holds the scan, this one runs no jq and draws from the stored summaries', async ($, on) => {
  const stored = { [`${FOLDER}/a.jsonl`]: { mtimeMs: MTIME - 5_000, size: LONG - 1, summary: SUMMARY } }
  const { jqRuns, sessions, scannedAtMs, stored: after } = await scanOnce($, on, {
    long: ['a', 'b'],
    store: { scanLease: { untilMs: NOW + 60_000 }, 'summaries.v5': stored },
  })

  expect(jqRuns).toEqual([])
  expect(sessions.map(session => session.id)).toEqual(['a'])
  expect(after['summaries.v5']).toEqual(stored)
  expect(after.scanLease).toEqual({ untilMs: NOW + 60_000 })
  // The pane's "ago" counts from when the holder's scan began, not from this session's look.
  expect(scannedAtMs).toBeLessThan(NOW)
})

test('a session that finds the scan free claims it, and runs jq two at a time', async ($, on) => {
  const { jqRuns, mostInFlight, sessions, stored } = await scanOnce($, on, {
    long: ['a', 'b', 'c', 'd', 'e'],
    store: { scanLease: { untilMs: NOW - 1 } },
  })

  expect(jqRuns.sort()).toEqual(['a', 'b', 'c', 'd', 'e'].map(id => `${FOLDER}/${id}.jsonl`))
  expect(mostInFlight).toBe(2)
  expect(sessions.map(session => session.id).sort()).toEqual(['a', 'b', 'c', 'd', 'e'])
  expect(Object.keys(stored['summaries.v5'] as object).length).toBe(5)
  expect(isLeaseLive(stored.scanLease, NOW)).toBe(true)
})

test('a store that refuses the claim leaves the scan to others', async ($, on) => {
  const { jqRuns, hasList } = await scanOnce($, on, { long: ['a'], refuses: true })

  expect(hasList).toBe(true)
  expect(jqRuns).toEqual([])
})

test('a scan that outlasts its claim starts no more jq, and keeps the summaries it had', async ($, on) => {
  const kept = { [`${FOLDER}/e.jsonl`]: { mtimeMs: MTIME - 5_000, size: LONG - 1, summary: SUMMARY } }
  const { jqRuns, sessions } = await scanOnce($, on, {
    long: ['a', 'b', 'c', 'd', 'e'],
    store: { 'summaries.v5': kept },
    jqTakesMs: 4.9 * 60_000,
  })

  expect(jqRuns.length).toBe(2)
  expect(sessions.map(session => session.id)).toContain('e')
})
