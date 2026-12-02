// Checks a memory folder against the rules the dreamer skill keeps it to. MEMORY.md is injected
// into every session, so a broken index, a note it doesn't list or a pasted secret costs every
// session afterwards; this runs after each dream and in each audit.

import type { ToolSpec } from 'claude-code'

export const TOOL_NAME = 'mcp__dreamer__check_memory'

export const CHECK_MEMORY: ToolSpec = {
  name: 'check_memory',
  description:
    'Checks a Claude Code memory folder: each note has frontmatter whose name matches its file, a description ' +
    'and a known type; feedback and project notes say why and how to apply them; MEMORY.md lists every note ' +
    'and nothing else, and stays short; no note holds anything that looks like a secret. Returns the problems ' +
    'and the counts. Follow the dreamer skill for how to use it.',
  inputSchema: {
    type: 'object',
    required: ['folder'],
    additionalProperties: false,
    properties: {
      folder: { type: 'string', description: 'Absolute path of the memory folder, the one holding MEMORY.md.' },
    },
  },
}

export const INDEX = 'MEMORY.md'
export const MAX_INDEX_LINES = 40
const TYPES = ['user', 'feedback', 'project', 'reference']

export type NoteFile = { file: string; text: string }
export type Problem = { file: string; problem: string }
export type Check = {
  notes: number
  indexLines: number
  withEvidence: number
  byType: Record<string, number>
  problems: Problem[]
}

const SECRETS: [string, RegExp][] = [
  ['an AWS access key', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['a GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/],
  ['an API key', /\bsk-[A-Za-z0-9_-]{20,}/],
  ['a Slack token', /\b(xox[a-z]|xapp)[.-][A-Za-z0-9.-]{10,}/],
  ['an Atlassian API token', /\bATATT[A-Za-z0-9_=-]{20,}/],
  ['a Google API key', /\bAIza[0-9A-Za-z_-]{35}/],
  ['an npm token', /\bnpm_[A-Za-z0-9]{36}\b/],
  ['a JSON Web Token', /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./],
  ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['credentials in a URL', /:\/\/[^/@\s]+:[^/@\s]+@/],
  // A value of 8+ characters with no spaces, so "never paste a password: ask" stays prose.
  ['a secret assignment', /(password|passwd|secret|api[_-]?key|access[_-]?token)["']?\s*[:=]\s*["']?[^\s"']{8,}/i],
]

/** The frontmatter's `name`, `description` and `type` (top level or under `metadata`), or undefined without one. */
export function frontmatter(text: string): Record<string, string> | undefined {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
  if (!match) return undefined
  const fields: Record<string, string> = {}
  for (const line of match[1].split(/\r?\n/)) {
    // name and description are top-level keys; type may sit under metadata.
    const field = /^(name|description|type):\s*(.*)$/.exec(line) ?? /^\s+(type):\s*(.*)$/.exec(line)
    if (field && !(field[1] in fields)) fields[field[1]] = field[2].trim().replace(/^["']|["']$/g, '')
  }
  return fields
}

function linkedFiles(index: string): string[] {
  return [...index.matchAll(/\]\((?:\.\/)?([^)\s#]+\.md)(?:#[^)\s]*)?\)/g)].map(m => m[1])
}

function scanSecrets(file: string, text: string, problems: Problem[]) {
  text.split('\n').forEach((line, i) => {
    for (const [kind, pattern] of SECRETS)
      if (pattern.test(line)) problems.push({ file, problem: `line ${i + 1} looks like ${kind}` })
  })
}

export function checkStore(index: string | undefined, notes: NoteFile[]): Check {
  const problems: Problem[] = []
  const byType: Record<string, number> = {}
  let withEvidence = 0

  for (const { file, text } of notes) {
    const fields = frontmatter(text)
    if (!fields) {
      problems.push({ file, problem: 'no frontmatter' })
    } else {
      if (fields.name !== file.replace(/\.md$/, ''))
        problems.push({ file, problem: `name is "${fields.name ?? ''}", not the file's name` })
      if (!fields.description) problems.push({ file, problem: 'no description' })
      if (!TYPES.includes(fields.type)) problems.push({ file, problem: `type is "${fields.type ?? ''}", not ${TYPES.join(', ')}` })
      else byType[fields.type] = (byType[fields.type] ?? 0) + 1
      if ((fields.type === 'feedback' || fields.type === 'project') && !(/\*\*Why:\*\*/.test(text) && /\*\*How to apply:\*\*/.test(text)))
        problems.push({ file, problem: 'a feedback or project note without **Why:** and **How to apply:**' })
    }
    if (/\*\*Evidence:\*\*/.test(text)) withEvidence++
    scanSecrets(file, text, problems)
  }

  const indexLines = index === undefined ? 0 : index.split('\n').filter(line => line.trim()).length
  if (index === undefined) {
    problems.push({ file: INDEX, problem: 'missing' })
  } else {
    const linked = linkedFiles(index)
    const names = new Set(notes.map(n => n.file))
    for (const file of linked) if (!names.has(file)) problems.push({ file: INDEX, problem: `lists ${file}, which doesn't exist` })
    for (const file of names) if (!linked.includes(file)) problems.push({ file, problem: `not listed in ${INDEX}` })
    if (indexLines > MAX_INDEX_LINES) problems.push({ file: INDEX, problem: `${indexLines} lines, over ${MAX_INDEX_LINES}` })
    scanSecrets(INDEX, index, problems)
  }

  return { notes: notes.length, indexLines, withEvidence, byType, problems }
}

/** What the tool returns. A secret is named by kind and line, never repeated. */
export function report(check: Check): string {
  const types = Object.entries(check.byType).map(([type, n]) => `${n} ${type}`).join(', ')
  return [
    `${check.notes} notes (${types || 'none typed'}), ${check.withEvidence} with evidence; ${INDEX} has ${check.indexLines} lines.`,
    check.problems.length ? `${check.problems.length} problem${check.problems.length === 1 ? '' : 's'}:` : 'No problems.',
    ...check.problems.map(p => `- ${p.file}: ${p.problem}`),
  ].join('\n')
}
