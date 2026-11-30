// Checks a journal entry for secrets before it goes into the vault. Sessions are full of pasted
// logs, tokens and connection strings, and a vault usually syncs somewhere, so a match blocks the
// write until the entry is rewritten without it.

import type { ToolSpec } from 'claude-code'

export const TOOL_NAME = 'mcp__tezcatl__scan_entry'

export const SCAN_ENTRY: ToolSpec = {
  name: 'scan_entry',
  description:
    'Scans a draft journal entry for secrets (API keys, tokens, private keys, credentials in URLs, ' +
    'password assignments). Any match means the entry must be rewritten without it before it is written ' +
    'to the vault. Follow the tezcatl skill for how to use it.',
  inputSchema: {
    type: 'object',
    required: ['text'],
    additionalProperties: false,
    properties: {
      text: { type: 'string', description: 'The whole draft entry, frontmatter included, exactly as it will be written.' },
    },
  },
}

const PATTERNS: [string, RegExp][] = [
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
  // A value of 8+ characters with no spaces, so "asks for a password: it failed" stays prose.
  ['a secret assignment', /(password|passwd|secret|api[_-]?key|access[_-]?token)["']?\s*[:=]\s*["']?[^\s"']{8,}/i],
]

export type Match = { line: number; kind: string }

export function scan(text: string): Match[] {
  const matches: Match[] = []
  text.split('\n').forEach((line, index) => {
    for (const [kind, pattern] of PATTERNS) if (pattern.test(line)) matches.push({ line: index + 1, kind })
  })
  return matches
}

/** What the tool returns: never the matching text itself, so the secret doesn't travel any further. */
export function report(text: string): string {
  const matches = scan(text)
  if (!matches.length) return 'Clean: no secrets found.'
  return [
    `Blocked: ${matches.length} possible secret${matches.length === 1 ? '' : 's'}. Rewrite these lines without them, then scan again.`,
    ...matches.map(m => `- line ${m.line}: looks like ${m.kind}`),
  ].join('\n')
}
