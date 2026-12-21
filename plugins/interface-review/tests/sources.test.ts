import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const SKILL_DIR = join(import.meta.dirname, '..', 'skills', 'interface-review')
const read = (file: string) => readFileSync(join(SKILL_DIR, file), 'utf8')

const skill = read('SKILL.md')
const charts = read('charts.md')
const sources = read('sources.md')

const HEADINGS = {
  Nielsen: '## Nielsen',
  'GOV.UK': '## GOV.UK',
  Rams: '## Dieter Rams',
  Manifesto: '## Sustainable Web Manifesto',
}
const SIZES = { Nielsen: 10, 'GOV.UK': 11, Rams: 10, Manifesto: 6 }

/** "Rams 3, 5, 7" and "Nielsen 3 and 5" cite one principle per number. */
function citations(text: string): Set<string> {
  const cited = new Set<string>()
  for (const [, source, numbers] of text.matchAll(/(Nielsen|GOV\.UK|Rams|Manifesto) (\d+(?:(?:, | and )\d+)*)/g))
    for (const number of numbers!.match(/\d+/g)!) cited.add(`${source} ${number}`)
  return cited
}

/** Each principle in sources.md, with what it's used as. */
function principles(): Map<string, string> {
  const found = new Map<string, string>()
  for (const [source, heading] of Object.entries(HEADINGS)) {
    const section = sources.slice(sources.indexOf(heading)).split('\n## ')[0]!
    for (const [, number, use] of section.matchAll(/^\| (\d+) \|[^|]+\| ([^|]+) \|$/gm)) found.set(`${source} ${number}`, use!)
  }
  return found
}

test('sources.md lists every principle of each source', () => {
  const listed = [...principles().keys()]
  for (const [source, size] of Object.entries(SIZES))
    assert.equal(listed.filter(key => key.startsWith(`${source} `)).length, size, source)
})

/** One numbered step of SKILL.md. */
const step = (number: number) => skill.split(/^## (?=\d\. )/m).find(part => part.startsWith(`${number}. `))!

const usedAs = (use: RegExp) => [...principles()].filter(([, uses]) => use.test(uses)).map(([key]) => key)

test('each step cites exactly the principles sources.md assigns to it', () => {
  assert.deepEqual([...citations(step(3))].sort(), usedAs(/\bcheck\b/i).sort())
  assert.deepEqual([...citations(step(4))].sort(), usedAs(/\bedit\b/i).sort())
  for (const question of usedAs(/\bquestion\b/i)) assert.ok(citations(step(6)).has(question), question)
})

test('sources.md lists exactly the WCAG criteria the skill cites', () => {
  const cited = new Set((skill + charts).match(/\b\d\.\d\.\d+\b/g))
  const listed = [...sources.matchAll(/^\| (\d\.\d\.\d+) \|/gm)].map(match => match[1]!)
  assert.deepEqual([...cited].sort(), listed.sort())
})

test('every file the skill points to exists', () => {
  const links = [...(skill + charts + sources).matchAll(/\]\(([\w-]+\.md)\)/g)].map(match => match[1]!)
  assert.ok(links.length > 0)
  for (const link of links) assert.ok(read(link).length > 0, link)
})
