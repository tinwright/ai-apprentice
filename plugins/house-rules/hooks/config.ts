// House Rules' settings: the scalar ones from /config (the manifest's userConfig), the rest from
// two JSON files, personal then per repository, the later one winning field by field.

export type Settings = {
  tracker: 'github' | 'none'
  branchNaming: 'issue-slug' | 'issue'
  statusLine: string
  voiceSkill: string
  ticketRequired: string[]
  checks: { lint?: string; typecheck?: string; test?: string }
  pr: { labels: string[]; teamReviewers: string[] }
  posting: { humanThreads: 'draft'; botThreads: 'reply-and-resolve' | 'draft'; rerequestCopilot: boolean }
}

export type Layer = { source: string; text: string }

export type Loaded = { settings: Settings; sources: string[]; problems: string[] }

export const PERSONAL_FILE = '.config/house-rules/config.json'
export const REPO_FILE = '.claude/house-rules.json'

export const defaults = (): Settings => ({
  tracker: 'github',
  branchNaming: 'issue-slug',
  statusLine: 'Needs you:',
  voiceSkill: '',
  ticketRequired: [],
  checks: {},
  pr: { labels: [], teamReviewers: [] },
  posting: { humanThreads: 'draft', botThreads: 'reply-and-resolve', rerequestCopilot: true },
})

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string')

/** Applies the manifest's userConfig values, which the engine has already validated. */
export const withOptions = (settings: Settings, options: Readonly<Record<string, unknown>>): Settings => ({
  ...settings,
  ...(options.tracker === 'github' || options.tracker === 'none' ? { tracker: options.tracker } : {}),
  ...(options.branchNaming === 'issue-slug' || options.branchNaming === 'issue'
    ? { branchNaming: options.branchNaming }
    : {}),
  ...(typeof options.statusLine === 'string' && options.statusLine.trim()
    ? { statusLine: options.statusLine.trim() }
    : {}),
  ...(typeof options.voiceSkill === 'string' ? { voiceSkill: options.voiceSkill.trim() } : {}),
})

/** Merges one JSON file over `settings`, reporting each field it had to ignore. */
export const withLayer = (settings: Settings, layer: Layer): { settings: Settings; problems: string[] } => {
  const problems: string[] = []
  const ignore = (field: string, why: string) => problems.push(`${layer.source}: ignored \`${field}\`, ${why}.`)
  let raw: unknown
  try {
    raw = JSON.parse(layer.text)
  } catch {
    return { settings, problems: [`${layer.source}: not valid JSON, so none of it applies.`] }
  }
  if (!isObject(raw)) return { settings, problems: [`${layer.source}: expected a JSON object.`] }

  const next: Settings = structuredClone(settings)
  for (const [field, value] of Object.entries(raw)) {
    switch (field) {
      case 'ticketRequired':
        if (isStringList(value)) next.ticketRequired = value
        else ignore(field, 'expected a list of repository patterns')
        break
      case 'checks':
        if (isObject(value) && Object.values(value).every(command => typeof command === 'string'))
          next.checks = { ...next.checks, ...pick(value, ['lint', 'typecheck', 'test'], ignore, 'checks') }
        else ignore(field, 'expected { "lint", "typecheck", "test" } commands')
        break
      case 'pr':
        if (isObject(value)) {
          if (value.labels !== undefined)
            isStringList(value.labels) ? (next.pr.labels = value.labels) : ignore('pr.labels', 'expected a list')
          if (value.teamReviewers !== undefined)
            isStringList(value.teamReviewers)
              ? (next.pr.teamReviewers = value.teamReviewers)
              : ignore('pr.teamReviewers', 'expected a list')
        } else ignore(field, 'expected an object')
        break
      case 'posting':
        if (isObject(value)) {
          if (value.botThreads === 'reply-and-resolve' || value.botThreads === 'draft')
            next.posting.botThreads = value.botThreads
          else if (value.botThreads !== undefined) ignore('posting.botThreads', 'expected "reply-and-resolve" or "draft"')
          if (typeof value.rerequestCopilot === 'boolean') next.posting.rerequestCopilot = value.rerequestCopilot
          else if (value.rerequestCopilot !== undefined) ignore('posting.rerequestCopilot', 'expected true or false')
          if (value.humanThreads !== undefined && value.humanThreads !== 'draft')
            ignore('posting.humanThreads', 'replies to people are always drafted for you to post')
        } else ignore(field, 'expected an object')
        break
      default:
        ignore(field, 'not a setting House Rules knows (the /config ones are set there)')
    }
  }
  return { settings: next, problems }
}

const pick = (
  value: Record<string, unknown>,
  keys: string[],
  ignore: (field: string, why: string) => void,
  prefix: string,
): Record<string, string> => {
  const picked: Record<string, string> = {}
  for (const [key, command] of Object.entries(value)) {
    if (keys.includes(key) && typeof command === 'string' && command.trim()) picked[key] = command.trim()
    else ignore(`${prefix}.${key}`, `expected one of ${keys.join(', ')} with a command`)
  }
  return picked
}

export const load = (options: Readonly<Record<string, unknown>>, layers: Layer[]): Loaded => {
  let settings = withOptions(defaults(), options)
  const problems: string[] = []
  for (const layer of layers) {
    const merged = withLayer(settings, layer)
    settings = merged.settings
    problems.push(...merged.problems)
  }
  return { settings, sources: layers.map(layer => layer.source), problems }
}

/** `cwd` and every directory above it, nearest first: where to look for the repository's root. */
export const ancestors = (cwd: string): string[] => {
  const parts = cwd.split('/').filter(Boolean)
  const dirs: string[] = []
  for (let i = parts.length; i >= 0; i--) dirs.push(`/${parts.slice(0, i).join('/')}`)
  return dirs
}

export const CACHE_DIR = '.cache/house-rules/rules'

/** Where a repository's rules are cached under CACHE_DIR: its path as folders, so no file name grows long. */
export const cacheName = (root: string): string => `${root.replace(/\/+$/, '')}/rules.md`
