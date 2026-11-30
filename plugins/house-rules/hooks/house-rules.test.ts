import { expect, test } from 'claude-code/testing'

import { ancestors, cacheName, defaults, load } from './config'
import { render, trackerRules } from './guidance'

test('a repository file wins over the personal one, field by field', () => {
  const { settings, problems } = load({}, [
    { source: 'personal', text: '{"checks": {"lint": "npm run lint", "test": "npm test"}, "pr": {"labels": ["a"]}}' },
    { source: 'repo', text: '{"checks": {"test": "npx vitest related --run"}}' },
  ])
  expect(settings.checks).toEqual({ lint: 'npm run lint', test: 'npx vitest related --run' })
  expect(settings.pr.labels).toEqual(['a'])
  expect(problems).toEqual([])
})

test('bad settings are reported, never thrown, and the rest still applies', () => {
  const { settings, problems } = load({}, [
    { source: 'broken', text: '{ nope' },
    {
      source: 'repo',
      text: '{"ticketRequired": "owner/repo", "posting": {"humanThreads": "post", "botThreads": "draft"}, "colour": 1}',
    },
  ])
  expect(settings.posting.botThreads).toBe('draft')
  expect(settings.posting.humanThreads).toBe('draft')
  expect(settings.ticketRequired).toEqual([])
  expect(problems.length).toBe(4)
  expect(problems[0]).toContain('not valid JSON')
})

test('/config values apply under the files, and junk values are ignored', () => {
  const { settings } = load({ tracker: 'none', branchNaming: 'nope', statusLine: '  Waiting on you:  ' }, [])
  expect(settings.tracker).toBe('none')
  expect(settings.branchNaming).toBe('issue-slug')
  expect(settings.statusLine).toBe('Waiting on you:')
})

test('the tracker rule names the branch format and the repositories that need an issue', () => {
  expect(trackerRules({ ...defaults(), branchNaming: 'issue' })).toContain('`123`')
  expect(trackerRules({ ...defaults(), ticketRequired: ['github.com/example/*'] })).toContain(
    '`github.com/example/*`, every worktree needs an issue first',
  )
  expect(trackerRules({ ...defaults(), tracker: 'none' })).toContain('No issue tracker')
})

test('render fills every placeholder and drops the empty bullets', () => {
  const template = '- {{tracker}}\n- {{pr}}\n- {{voice}}\nEnd with `{{statusLine}}`.\n{{problems}}'
  const text = render(template, load({}, []))
  expect(text).not.toContain('{{')
  expect(text).not.toMatch(/^- $/m)
  expect(text).toContain('`Needs you:`')
})

test('ancestors walks from the directory up to the root', () => {
  expect(ancestors('/a/b')).toEqual(['/a/b', '/a', '/'])
})

// Tests can't read files, so the engine tests use a small template with the real placeholders.
const RULES = '# House Rules\n{{problems}}\n## Shipping\n\n- {{checks}}\n- {{pr}}\n\nEnd with `{{statusLine}}`.'

test('the cache keeps each repository\'s rules under its own path, as the shell hook looks for them', () => {
  expect(cacheName('/home/me/proj')).toBe('/home/me/proj/rules.md')
  expect(cacheName('/')).toBe('/rules.md')
})

test('a placeholder render does not know is reported, not sent as is', () => {
  const text = render('# Rules\n{{problems}}\nEnd with {{statusline}}.', load({}, []))
  expect(text).toContain('`{{statusline}}` is not a placeholder')
})

test('each session start writes the rules for its repository, filled in from /config', { options: { statusLine: 'Over to you:' } }, async ($, on) => {
  const written: Record<string, string> = {}
  on('session.cwd', () => ({ value: '/home/me/proj/src' }))
  on('env.get', () => ({ value: '/home/me' }))
  on('fs.exists', (_$, e) => ({ value: e.path === '/home/me/proj/.git' }))
  on('fs.read', (_$, e) => ({ value: e.path.endsWith('/guidance/rules.md') ? RULES : '' }))
  on('fs.write', (_$, e) => {
    written[e.path] = e.text
    return { value: undefined }
  })
  on('command.register', () => ({ value: { command: 'house-rules' } }))
  on('session.start', (_$, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/home/me/proj/src' } as never)
  const rules = written['/home/me/.cache/house-rules/rules/home/me/proj/rules.md'] ?? ''
  expect(rules).toContain('# House Rules')
  expect(rules).toContain('`Over to you:`')
  expect(rules).not.toContain('{{')
  expect(written['/home/me/.cache/house-rules/rules/default.md']).toContain('`Over to you:`')
})

test('/house-rules finds the repository file from a subfolder, shows the settings and refreshes the rules', async ($, on) => {
  const files: Record<string, string> = {
    '/home/me/.config/house-rules/config.json': '{"checks": {"lint": "npm run lint"}}',
    '/home/me/proj/.git': '',
    '/home/me/proj/.claude/house-rules.json': '{"checks": {"test": "npm test"}, "colour": 1}',
  }
  const written: string[] = []
  on('session.cwd', () => ({ value: '/home/me/proj/src' }))
  on('env.get', () => ({ value: '/home/me' }))
  on('fs.exists', (_$, e) => ({ value: e.path in files }))
  on('fs.read', (_$, e) => ({ value: e.path.endsWith('/guidance/rules.md') ? RULES : (files[e.path] ?? '') }))
  on('fs.write', (_$, e) => {
    written.push(e.path)
    return { value: undefined }
  })
  const { text } = await $.command.run({ command: 'house-rules' } as never)
  expect(text).toContain('from ~/.config/house-rules/config.json, /home/me/proj/.claude/house-rules.json')
  expect(text).toContain('lint `npm run lint`, test `npm test`')
  expect(text).toContain('ignored `colour`')
  expect(text).toContain('## Shipping')
  expect(written).toContain('/home/me/.cache/house-rules/rules/home/me/proj/rules.md')
})
