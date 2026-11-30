import { expect, test } from 'claude-code/testing'

import { SECTIONS, TOOL_NAME, checkPage } from './page'

const META = {
  subject: 'Checkout service',
  vocabulary: 'Domain-driven design',
  lastRefreshed: '2026-11-30T09:00:00Z',
  repos: ['owner/checkout'],
  watermarks: { code: { 'owner/checkout': 'abc123' }, team: '2026-11-30T09:00:00Z', web: '2026-11-30T09:00:00Z' },
  sources: ['https://example.com/adr/1'],
}

const GLOSSARY = {
  aggregate: { term: 'Aggregate', definition: 'A cluster of objects changed as one.', source: 'https://example.com/ddd' },
  'cart-blob': { term: 'Cart blob', definition: 'What the team calls the serialized cart.', local: true },
}

const section = (id: string, body = '') => `<section id="${id}">${body}</section>`

function page({
  sections = SECTIONS.filter(s => s.required).map(s => s.id),
  meta = JSON.stringify(META) as string | null,
  glossary = JSON.stringify(GLOSSARY) as string | null,
  terms = ['aggregate', 'cart-blob'],
} = {}): string {
  const body = sections
    .map(id => (id === 'terms' ? section(id, terms.map(t => `<span class="v" data-term="${t}">x</span>`).join('')) : section(id)))
    .join('\n')
  return [
    '<html><body>',
    body,
    meta === null ? '' : `<script type="application/json" id="guide-meta">${meta}</script>`,
    glossary === null ? '' : `<script type="application/json" id="guide-glossary">${glossary}</script>`,
    '</body></html>',
  ].join('\n')
}

test('a page with the required sections, valid blocks and matching terms holds the contract', () => {
  expect(checkPage(page())).toEqual([])
})

test('optional sections may appear, in their place', () => {
  const ids = ['short-version', 'names', 'anatomy', 'trace', 'terms', 'history', 'roadmap', 'start-here', 'glossary', 'changelog']
  expect(checkPage(page({ sections: ids }))).toEqual([])
})

test('a missing required section and a section out of order are both reported', () => {
  const ids = ['short-version', 'trace', 'anatomy', 'terms', 'start-here', 'glossary', 'changelog']
  const problems = checkPage(page({ sections: ids }))
  expect(problems).toContain('missing the required section #history')
  expect(problems.some(p => p.startsWith('sections are out of order'))).toBe(true)
})

test('a hover term without a glossary entry, and an entry never used, are reported', () => {
  const problems = checkPage(page({ terms: ['aggregate', 'saga'] }))
  expect(problems).toContain('data-term "saga" has no glossary entry')
  expect(problems).toContain('glossary "cart-blob" is never used in a data-term on the page')
})

test('a glossary entry needs a source URL unless it is marked as local jargon', () => {
  const glossary = JSON.stringify({ ...GLOSSARY, aggregate: { term: 'Aggregate', definition: 'x', source: 'a book' } })
  expect(checkPage(page({ glossary }))).toEqual([
    'glossary "aggregate" needs a source URL, or "local": true for the team\'s own jargon',
  ])
})

test('the meta block must exist, parse, and carry a code watermark for every repo', () => {
  expect(checkPage(page({ meta: null }))).toContain('no <script type="application/json" id="guide-meta"> block')
  expect(checkPage(page({ meta: '{ not json' }))[0]).toMatch(/^guide-meta isn't valid JSON/)
  const meta = JSON.stringify({ ...META, repos: ['owner/checkout', 'owner/web'], lastRefreshed: 'last week' })
  expect(checkPage(page({ meta }))).toEqual([
    'guide-meta "lastRefreshed" must be an ISO date',
    'guide-meta has no code watermark for owner/web',
  ])
})

test('without a glossary block the page says so and stops there', () => {
  expect(checkPage(page({ glossary: null }))).toEqual(['no <script type="application/json" id="guide-glossary"> block'])
})

test('check_page reads the file through the engine and reports on it', async ($, on) => {
  const files: Record<string, string> = { '/guides/checkout.html': page({ terms: ['aggregate'] }) }
  on('fs.read', (_$, e) => {
    const text = files[e.path]
    return (text === undefined ? { deny: 'no such file' } : { value: text }) as never
  })

  const r = await $.tool.call({ tool: TOOL_NAME, path: '/guides/checkout.html' } as never)
  expect(String(r.result)).toContain('breaks the page contract in 1 place')
  expect(String(r.result)).toContain('glossary "cart-blob" is never used')

  const unreadable = await $.tool.call({ tool: TOOL_NAME, path: '/guides/missing.html' } as never)
  expect(unreadable.deny).toContain("Couldn't read /guides/missing.html")

  const missing = await $.tool.call({ tool: TOOL_NAME } as never)
  expect(missing.deny).toContain('Pass path')
})
