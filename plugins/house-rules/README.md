# House Rules

🇫🇷 [Français](README.fr.md) · 🇪🇸 [Español](README.es.md)

Opinionated team workflow for GitHub: issue-first worktrees, draft PRs with a review guide, verified reviews, and working rules Claude follows every session.

## Install

In Claude Code, add the tinwright marketplace once, then install the plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install house-rules@tinwright
```

## What it does

Every session starts with a short set of working rules. Claude reviews its own plans before
showing them, stops after two failed attempts instead of looping, runs the checks before pushing,
and opens pull requests as drafts. It drafts replies to people for you to post, and ends each turn
with a `Needs you:` line listing what waits on you.

Three skills cover the git side:

- **branch**: every piece of work in its own worktree, on a branch named after its GitHub issue
  (`123-fix-login`). It files the issue first when there isn't one.
- **commit-and-push**: groups your changes into ordered conventional commits, shows you the plan,
  pushes, and makes sure a draft PR exists.
- **git-push**: never `--no-verify`, always a draft, and a **review guide** at the top of every
  PR: what approving means, the one to three places worth a careful read with the author's answer
  for each, what was already checked, and the risk.

Your own instructions (CLAUDE.md, memory, what you say in chat) always win over these rules.

## How to use it

Start a session and ask for work as usual: "start on issue 42", "commit and push", "open the PR".
Type `/house-rules` to see the settings in force and the rules Claude is following.

The rules reach Claude when a session starts, from a copy the plugin keeps in
`~/.cache/house-rules/`. Right after you install it or change a setting, they apply from the next
session; the first one only gets a short note, and so does the first session in a repository
whose `.claude/house-rules.json` Claude hasn't read yet. House Rules runs on macOS and Linux.

## Settings

In `/config`: the issue tracker (`github` or `none`), the branch name format (`123-fix-login` or
`123`), the label of the waiting-on-you line, and a voice skill Claude loads before writing
anything sent under your name.

Per-repository settings go in `.claude/house-rules.json`, personal ones in
`~/.config/house-rules/config.json`, and the repository's file wins:

```json
{
  "ticketRequired": ["github.com/example-org/*"],
  "checks": { "lint": "npm run lint", "typecheck": "npm run typecheck", "test": "npm test" },
  "pr": { "labels": ["needs-review"], "teamReviewers": ["example-org/web"] },
  "posting": { "botThreads": "reply-and-resolve", "rerequestCopilot": true }
}
```

Without `checks`, Claude reads them from the repository's CI workflow.

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
