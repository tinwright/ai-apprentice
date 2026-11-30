import type { EngineInterface as Engine, PluginOptions, Register } from 'claude-code'

import { CACHE_DIR, PERSONAL_FILE, REPO_FILE, ancestors, cacheName, load, type Layer, type Loaded } from './config'
import { render } from './guidance'

async function repoRoot($: Engine, cwd: string): Promise<string> {
  for (const dir of ancestors(cwd)) if (await $.fs.exists(`${dir}/.git`)) return dir
  return cwd
}

async function settingsFor($: Engine, options: PluginOptions, root?: string): Promise<Loaded> {
  const layers: Layer[] = []
  const home = await $.env.get('HOME')
  const personal = home ? `${home}/${PERSONAL_FILE}` : undefined
  if (personal && (await $.fs.exists(personal)))
    layers.push({ source: `~/${PERSONAL_FILE}`, text: await $.fs.read(personal) })
  const file = root && `${root}/${REPO_FILE}`
  if (file && (await $.fs.exists(file))) layers.push({ source: file, text: await $.fs.read(file) })
  return load(options, layers)
}

// Writes the filled-in rules where hooks/session-start.sh prints them from. Plugin modules can't
// add to the conversation's context, so a command hook carries them in.
async function writeRules($: Engine, options: PluginOptions, cwd: string) {
  const root = await repoRoot($, cwd)
  const loaded = await settingsFor($, options, root)
  const template = await $.fs.read(`${$.plugin.root}/guidance/rules.md`)
  const rules = render(template, loaded)
  const home = await $.env.get('HOME')
  if (home) {
    await $.fs.write(`${home}/${CACHE_DIR}${cacheName(root)}`, rules)
    await $.fs.write(`${home}/${CACHE_DIR}/default.md`, render(template, await settingsFor($, options)))
  }
  return { loaded, rules }
}

export const register: Register = (on, options) => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'house-rules',
      description: 'Show the House Rules settings in force here, where they came from, and the rules Claude follows',
    })
    await writeRules($, options, await $.session.cwd())
    return next(e)
  }).catch((_$, e, next) => next(e))

  // The shell hook prints the copy before session.start refreshes it, so refresh it after each turn too:
  // a changed setting then reaches the very next session.
  on('turn.complete', async ($, e, next) => {
    await writeRules($, options, await $.session.cwd())
    return next(e)
  }).catch((_$, e, next) => next(e))

  on('command.run', { command: 'house-rules' }, async $ => {
    const { loaded, rules } = await writeRules($, options, await $.session.cwd())
    const from = loaded.sources.length ? loaded.sources.join(', ') : 'defaults and /config only'
    return {
      text: [
        `House Rules settings (from ${from}):`,
        '```json',
        JSON.stringify(loaded.settings, null, 2),
        '```',
        ...loaded.problems.map(problem => `- ${problem}`),
        '',
        'Claude reads these rules at the start of each session (a settings change applies from the next one):',
        '',
        rules,
      ].join('\n'),
    }
  })
}
