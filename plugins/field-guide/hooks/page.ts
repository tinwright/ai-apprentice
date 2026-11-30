// Checks a field guide page against the page contract in skills/field-guide/page-contract.md, so
// the skill can catch a dangling hover term or a lost meta block before it publishes. Plain
// string in, problems out: the page is never run, only read.

import type { ToolSpec } from 'claude-code'

export const TOOL_NAME = 'mcp__field-guide__check_page'

export const CHECK_PAGE: ToolSpec = {
  name: 'check_page',
  description:
    'Checks a field guide HTML file against its page contract: sections present and in order, the ' +
    'guide-meta and guide-glossary blocks valid, every data-term defined in the glossary and every ' +
    'glossary entry used on the page. Follow the field-guide skill for when to run it.',
  inputSchema: {
    type: 'object',
    required: ['path'],
    additionalProperties: false,
    properties: {
      path: { type: 'string', description: 'Absolute path to the page file.' },
    },
  },
}

/** Section ids in page order. Required ones must be there; the others appear when sources support them. */
export const SECTIONS: { id: string; required: boolean }[] = [
  { id: 'short-version', required: true },
  { id: 'names', required: false },
  { id: 'anatomy', required: true },
  { id: 'trace', required: true },
  { id: 'terms', required: true },
  { id: 'retire', required: false },
  { id: 'history', required: true },
  { id: 'gaps', required: false },
  { id: 'roadmap', required: false },
  { id: 'motion', required: false },
  { id: 'maturity', required: false },
  { id: 'start-here', required: true },
  { id: 'glossary', required: true },
  { id: 'changelog', required: true },
]

type JsonBlock = { found: false } | { found: true; value: unknown } | { found: true; error: string }

/** A tag's attributes, quoted either way or bare, by lower-case name. */
function attributes(source: string): Map<string, string> {
  const found = new Map<string, string>()
  for (const m of source.matchAll(/([^\s"'=<>/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g))
    found.set(m[1].toLowerCase(), m[2] ?? m[3] ?? m[4])
  return found
}

/** The page's markup without scripts, styles and comments, whose text only looks like tags. */
const markupOf = (html: string) =>
  html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')

/** Every opening tag's attributes, in page order. */
const tagsOf = (markup: string) =>
  [...markup.matchAll(/<([a-zA-Z][\w-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g)].map(m => ({
    name: m[1].toLowerCase(),
    attributes: attributes(m[2]),
  }))

function jsonBlock(html: string, id: string): JsonBlock {
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '')
  for (const m of withoutComments.matchAll(/<script\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/script\s*>/gi)) {
    const attrs = attributes(m[1])
    if (attrs.get('id') !== id) continue
    if (attrs.get('type')?.toLowerCase() !== 'application/json') return { found: true, error: 'needs type="application/json"' }
    try {
      return { found: true, value: JSON.parse(m[2]) }
    } catch (error) {
      return { found: true, error: `isn't valid JSON (${(error as Error).message})` }
    }
  }
  return { found: false }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/
const isIsoDate = (value: string) => ISO_DATE.test(value) && !Number.isNaN(Date.parse(value))

function metaProblems(meta: unknown): string[] {
  if (!isObject(meta)) return ['guide-meta must be a JSON object']
  const problems: string[] = []
  for (const field of ['subject', 'vocabulary', 'lastRefreshed'])
    if (typeof meta[field] !== 'string' || !meta[field]) problems.push(`guide-meta needs "${field}"`)
  if (typeof meta.lastRefreshed === 'string' && meta.lastRefreshed && !isIsoDate(meta.lastRefreshed))
    problems.push('guide-meta "lastRefreshed" must be an ISO date, such as 2026-11-30T09:00:00Z')
  const repos = Array.isArray(meta.repos) ? meta.repos : []
  if (repos.length === 0 || !repos.every(repo => typeof repo === 'string' && repo))
    problems.push('guide-meta needs "repos", a non-empty list of names')
  if (!Array.isArray(meta.sources) || !meta.sources.every(source => typeof source === 'string'))
    problems.push('guide-meta needs "sources", a list of links or keys')
  const watermarks = meta.watermarks
  if (!isObject(watermarks) || !isObject(watermarks.code))
    problems.push('guide-meta needs "watermarks.code", one commit per repo')
  else
    for (const repo of repos)
      if (typeof repo === 'string' && typeof watermarks.code[repo] !== 'string')
        problems.push(`guide-meta has no code watermark for ${repo}`)
  return problems
}

function glossaryProblems(glossary: Record<string, unknown>): string[] {
  const problems: string[] = []
  for (const [slug, entry] of Object.entries(glossary)) {
    if (!isObject(entry)) {
      problems.push(`glossary "${slug}" must be an object`)
      continue
    }
    if (typeof entry.term !== 'string' || !entry.term) problems.push(`glossary "${slug}" needs a term`)
    if (typeof entry.definition !== 'string' || !entry.definition) problems.push(`glossary "${slug}" needs a definition`)
    const sourced = typeof entry.source === 'string' && /^https?:\/\//.test(entry.source)
    if (!sourced && entry.local !== true)
      problems.push(`glossary "${slug}" needs a source URL, or "local": true for the team's own jargon`)
  }
  return problems
}

/** Every way the page breaks the contract; empty when it holds. */
export function checkPage(html: string): string[] {
  const problems: string[] = []
  const tags = tagsOf(markupOf(html))

  const ids = tags.flatMap(tag => (tag.name === 'section' && tag.attributes.get('id')) || [])
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i)))
    problems.push(`more than one section has id "${id}"`)
  for (const section of SECTIONS)
    if (section.required && !ids.includes(section.id)) problems.push(`missing the required section #${section.id}`)
  const order = SECTIONS.map(s => s.id).filter(id => ids.includes(id))
  const onPage = [...new Set(ids)].filter(id => order.includes(id))
  if (onPage.join() !== order.join())
    problems.push(`sections are out of order: expected ${order.join(', ')}; found ${onPage.join(', ')}`)

  const meta = jsonBlock(html, 'guide-meta')
  if (!meta.found) problems.push('no <script type="application/json" id="guide-meta"> block')
  else if ('error' in meta) problems.push(`guide-meta ${meta.error}`)
  else problems.push(...metaProblems(meta.value))

  const glossaryBlock = jsonBlock(html, 'guide-glossary')
  if (!glossaryBlock.found) {
    problems.push('no <script type="application/json" id="guide-glossary"> block')
    return problems
  }
  if ('error' in glossaryBlock) return [...problems, `guide-glossary ${glossaryBlock.error}`]
  if (!isObject(glossaryBlock.value)) return [...problems, 'guide-glossary must be a JSON object of slug → entry']
  const glossary = glossaryBlock.value
  problems.push(...glossaryProblems(glossary))

  const used = new Set(tags.flatMap(tag => tag.attributes.get('data-term') || []))
  for (const slug of used) if (!Object.hasOwn(glossary, slug)) problems.push(`data-term "${slug}" has no glossary entry`)
  for (const slug of Object.keys(glossary))
    if (!used.has(slug)) problems.push(`glossary "${slug}" is never used in a data-term on the page`)

  return problems
}

/** What the check_page tool answers. */
export function report(path: string, html: string): string {
  const problems = checkPage(html)
  if (problems.length === 0) return `${path} holds the page contract.`
  return [`${path} breaks the page contract in ${problems.length} place${problems.length === 1 ? '' : 's'}:`, ...problems.map(p => `- ${p}`)].join('\n')
}
