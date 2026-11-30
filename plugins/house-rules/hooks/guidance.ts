// Fills guidance/rules.md's {{placeholders}} from the settings, so the rules Claude reads name this
// person's tracker, checks and status line instead of describing the options.

import type { Loaded, Settings } from './config'

const code = (text: string) => `\`${text}\``

export const trackerRules = (settings: Settings): string => {
  if (settings.tracker === 'none')
    return 'No issue tracker is set up, so no issue is needed before a branch. Name branches after the work, in kebab-case.'
  const example = settings.branchNaming === 'issue' ? '123' : '123-fix-login'
  const required = settings.ticketRequired.length
    ? ` In ${settings.ticketRequired.map(code).join(', ')}, every worktree needs an issue first, spikes included: file one with \`gh issue create\` rather than working without it.`
    : ' An issue is welcome but not required.'
  return `Work is tracked in GitHub Issues. Branches are named after their issue: ${code(example)}. A PR body says \`Closes #123\`.${required}`
}

export const checkRules = (settings: Settings): string => {
  const entries = Object.entries(settings.checks)
  if (!entries.length)
    return 'Find the checks in the repository: its CI workflow under `.github/workflows/`, then its package scripts or Makefile. Run what CI runs.'
  return `Run these before pushing: ${entries.map(([name, command]) => `${name} ${code(command)}`).join(', ')}.`
}

export const prRules = (settings: Settings): string => {
  const parts: string[] = []
  if (settings.pr.labels.length) parts.push(`add the labels ${settings.pr.labels.map(code).join(', ')}`)
  if (settings.pr.teamReviewers.length)
    parts.push(`request review from ${settings.pr.teamReviewers.map(code).join(', ')}`)
  return parts.length ? `On every new PR, ${parts.join(' and ')}.` : ''
}

export const botThreadRules = (settings: Settings): string => {
  const reply =
    settings.posting.botThreads === 'reply-and-resolve'
      ? 'reply in one line saying what changed, and resolve the thread'
      : 'draft the reply and leave the thread open'
  const rerequest = settings.posting.rerequestCopilot ? ' Re-request a Copilot review once per push.' : ''
  return `Bot review threads (Copilot and the like): fix, push, then ${reply}.${rerequest}`
}

export const voiceRule = (settings: Settings): string =>
  settings.voiceSkill
    ? `Before drafting anything that goes out under the user's name (PR descriptions, review replies, issues, chat messages, docs), load the ${code(settings.voiceSkill)} skill: it sets the wording.`
    : ''

export const render = (template: string, loaded: Loaded): string => {
  const { settings } = loaded
  const known = ['statusLine', 'tracker', 'checks', 'pr', 'botThreads', 'voice', 'problems']
  const unknown = [...new Set([...template.matchAll(/\{\{(\w+)\}\}/g)].map(match => match[1] ?? ''))].filter(
    key => !known.includes(key),
  )
  const problems = [
    ...loaded.problems,
    ...unknown.map(key => `guidance/rules.md: \`{{${key}}}\` is not a placeholder House Rules fills in.`),
  ]
  const values: Record<string, string> = {
    statusLine: settings.statusLine,
    tracker: trackerRules(settings),
    checks: checkRules(settings),
    pr: prRules(settings),
    botThreads: botThreadRules(settings),
    voice: voiceRule(settings),
    problems: problems.length
      ? `\nHouse Rules could not use part of its settings; tell the user once:\n${problems.map(problem => `- ${problem}`).join('\n')}\n`
      : '',
  }
  return template
    .replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match)
    .replace(/^- \n/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
