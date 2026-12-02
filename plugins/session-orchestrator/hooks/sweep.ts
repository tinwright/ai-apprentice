// Decides which sessions an hourly sweep has to read, from the state file and list_sessions. The
// sweep is cheap only if it skips every session that hasn't moved, and that diff is easy to get
// wrong by eye across dozens of sessions, so it lives here as a plain function.

import type { ToolSpec } from 'claude-code'

export const TOOL_NAME = 'mcp__session-orchestrator__plan_sweep'

export const PLAN_SWEEP: ToolSpec = {
  name: 'plan_sweep',
  description:
    'Compares list_sessions output with the orchestrator state file and says which sessions the sweep ' +
    'must read (new, moved since last seen, or waiting on the user), which are parked, which are gone, ' +
    'and the new "Last seen activity" section to write back. Follow the session-orchestrator skill.',
  inputSchema: {
    type: 'object',
    required: ['statePath', 'sessions'],
    additionalProperties: false,
    properties: {
      statePath: { type: 'string', description: 'Absolute path to the state file.' },
      sessions: {
        type: 'array',
        description: 'The list_sessions result, as returned.',
        items: { type: 'object' },
      },
    },
  },
}

export type Session = {
  sessionId: string
  title?: string
  lastActivityAt?: string
  isRunning?: boolean
  isArchived?: boolean
}

export type State = {
  lastSeen: Map<string, string>
  waiting: Set<string>
  parked: Map<string, string>
}

export type Plan = {
  read: { session: Session; why: 'new' | 'moved' | 'waiting' }[]
  parked: { session: Session; until: string }[]
  unchanged: Session[]
  gone: string[]
  lastSeenSection: string
}

const SESSION_ID = /local_[0-9a-f-]{36}/g

/** The bullet lines under a `## <heading…>` up to the next `## `. */
function sectionLines(text: string, heading: string): string[] {
  const lines = text.split('\n')
  const start = lines.findIndex(l => l.toLowerCase().startsWith(`## ${heading.toLowerCase()}`))
  if (start < 0) return []
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '))
  return lines.slice(start + 1, end < 0 ? undefined : end).filter(l => l.trimStart().startsWith('- '))
}

const cells = (line: string) => line.replace(/^\s*-\s*/, '').split('|').map(c => c.trim())

export function parseState(text: string): State {
  const lastSeen = new Map<string, string>()
  for (const line of sectionLines(text, 'Last seen activity')) {
    const [id, at] = cells(line)
    if (id && at) lastSeen.set(id, at.split(/\s/)[0] ?? at)
  }
  const waiting = new Set<string>()
  for (const line of sectionLines(text, 'Waiting')) {
    const [ids = ''] = cells(line)
    for (const id of ids.match(SESSION_ID) ?? []) waiting.add(id)
  }
  const parked = new Map<string, string>()
  for (const line of sectionLines(text, 'Parked')) {
    const [ids = '', ...rest] = cells(line)
    const until = rest.at(-1) ?? 'until further notice'
    for (const id of ids.match(SESSION_ID) ?? []) parked.set(id, until)
  }
  return { lastSeen, waiting, parked }
}

/** A park holds until its date passes; anything that isn't a date ("until <name> says") holds. */
function stillParked(until: string, today: string): boolean {
  return !/^\d{4}-\d{2}-\d{2}$/.test(until) || until > today
}

export function planSweep(stateText: string, sessions: Session[], now: Date): Plan {
  const state = parseState(stateText)
  const today = now.toISOString().slice(0, 10)
  const live = sessions.filter(s => s.sessionId && !s.isArchived)
  const plan: Plan = { read: [], parked: [], unchanged: [], gone: [], lastSeenSection: '' }

  for (const session of live) {
    const until = state.parked.get(session.sessionId)
    if (until !== undefined && stillParked(until, today)) {
      plan.parked.push({ session, until })
      continue
    }
    const seen = state.lastSeen.get(session.sessionId)
    if (seen === undefined) plan.read.push({ session, why: 'new' })
    else if (session.lastActivityAt && session.lastActivityAt !== seen) plan.read.push({ session, why: 'moved' })
    else if (state.waiting.has(session.sessionId)) plan.read.push({ session, why: 'waiting' })
    else plan.unchanged.push(session)
  }

  const liveIds = new Set(live.map(s => s.sessionId))
  plan.gone = [...new Set([...state.waiting, ...state.lastSeen.keys()])].filter(id => !liveIds.has(id))
  plan.lastSeenSection = [
    '## Last seen activity',
    '',
    ...live.filter(s => s.lastActivityAt).map(s => `- ${s.sessionId} | ${s.lastActivityAt}`),
    ...plan.gone.flatMap(id => (state.lastSeen.has(id) ? [`- ${id} | ${state.lastSeen.get(id)}`] : [])),
  ].join('\n')
  return plan
}

const label = (s: Session) => `[${s.title ?? s.sessionId}](#${s.sessionId})`

export function report(plan: Plan): string {
  const out: string[] = []
  out.push(`Read with list_events (${plan.read.length}):`)
  for (const { session, why } of plan.read) out.push(`- ${label(session)}: ${why}`)
  if (plan.read.length === 0) out.push('- none: nothing moved.')
  if (plan.parked.length) {
    out.push('', 'Parked, skip:')
    for (const { session, until } of plan.parked) out.push(`- ${label(session)} until ${until}`)
  }
  if (plan.gone.length) {
    out.push('', 'In the state file but not listed (archived, deleted, or past the list limit):')
    for (const id of plan.gone) out.push(`- ${id}`)
  }
  out.push('', `Unchanged: ${plan.unchanged.length}.`, '', 'Replace the state file\'s last section with:', '', plan.lastSeenSection)
  return out.join('\n')
}
